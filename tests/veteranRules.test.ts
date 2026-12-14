import { Attack, Defence, Movement } from '@civ-clone/core-unit/Yields';
import {
  BaseYield,
  Yield as UnitYield,
} from '@civ-clone/core-unit/Rules/Yield';
import veteranRules, { veteranRuleId } from '../veteranRules';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovement from '@civ-clone/core-unit-improvement/UnitImprovement';
import UnitImprovementRegistry from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { Veteran } from '../UnitImprovements';
import World from '@civ-clone/core-world/World';
import YieldValue from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import { hasPromotion } from '@civ-clone/core-unit-promotion/promotions';

// The rules a veteran had before 0.2, copied from base-unit-yield's `unitYieldRules` (`improvements`), which civ2-unit
//  uses, and civ1-unit's `Rules/Unit/yield.ts`, which has the same code under its own prefix.
const previousRules = (
  prefix: string,
  unitImprovementRegistry: UnitImprovementRegistry,
  ruleRegistry: RuleRegistry
): UnitYield[] =>
  (
    [[Veteran, 0.5, Attack, Defence]] as [
      typeof UnitImprovement,
      number,
      ...(typeof YieldValue)[]
    ][]
  ).flatMap(
    ([UnitImprovementType, modifier, ...YieldTypes]: [
      typeof UnitImprovement,
      number,
      ...(typeof YieldValue)[]
    ]): UnitYield[] =>
      YieldTypes.map(
        (YieldType: typeof YieldValue): UnitYield =>
          new UnitYield(
            `${prefix}:unit/yield/improvement/${UnitImprovementType.name}/${YieldType.name}`,
            new Criterion(
              (unit: Unit, unitYield: YieldValue): boolean =>
                unitYield instanceof YieldType
            ),
            new Criterion((unit: Unit): boolean =>
              unitImprovementRegistry
                .getByUnit(unit)
                .some(
                  (unitImprovement: UnitImprovement): boolean =>
                    unitImprovement instanceof UnitImprovementType
                )
            ),
            new Effect((unit: Unit, unitYield: YieldValue): void => {
              const baseYield = new YieldType();

              ruleRegistry.process(
                BaseYield,
                unit.constructor as typeof Unit,
                baseYield
              );

              unitYield.add(
                baseYield.value() * modifier,
                UnitImprovementType.name
              );
            })
          )
      )
  );

class Musketman extends Unit {}
class Catapult extends Unit {}

const stats = new Map<typeof Unit, [number, number, number]>([
  [Musketman, [1, 3, 1]],
  [Catapult, [6, 1, 1]],
]);

const game = () => {
  const ruleRegistry = new RuleRegistry(),
    unitImprovementRegistry = new UnitImprovementRegistry(),
    world = new World(new Generator(1, 1)),
    tile = new Tile(0, 0, new Terrain(), world);

  ruleRegistry.register(
    ...[Attack, Defence, Movement].flatMap(
      (YieldType: typeof YieldValue, index: number) => [
        new BaseYield(
          new Criterion(
            (UnitType: typeof Unit, unitYield: YieldValue): boolean =>
              stats.has(UnitType) && unitYield instanceof YieldType
          ),
          new Effect((UnitType: typeof Unit, unitYield: YieldValue): void =>
            unitYield.set(stats.get(UnitType)![index])
          )
        ),
        new UnitYield(
          new Criterion(
            (unit: Unit, unitYield: YieldValue): boolean =>
              stats.has(unit.constructor as typeof Unit) &&
              unitYield instanceof YieldType
          ),
          new Effect((unit: Unit, unitYield: YieldValue): void =>
            unitYield.set(stats.get(unit.constructor as typeof Unit)![index])
          )
        ),
      ]
    )
  );

  return { ruleRegistry, tile, unitImprovementRegistry };
};

// Every unit's yields, as values and the names they came from, before and after it is a veteran.
const yieldsOf = (
  rules: (
    unitImprovementRegistry: UnitImprovementRegistry,
    ruleRegistry: RuleRegistry
  ) => UnitYield[]
) => {
  const { ruleRegistry, tile, unitImprovementRegistry } = game(),
    player = new Player();

  ruleRegistry.register(...rules(unitImprovementRegistry, ruleRegistry));

  return [Musketman, Catapult].flatMap((UnitType: typeof Unit) => {
    const unit = new UnitType(null, player, tile, ruleRegistry),
      read = () =>
        unit
          .yield(new Attack(), new Defence(), new Movement())
          .map((unitYield: YieldValue) => [
            unitYield.value(),
            unitYield.values(),
          ]);

    const before = read();

    unitImprovementRegistry.register(new Veteran(unit));

    return [before, read()];
  });
};

describe('Veteran', (): void => {
  it('is a Promotion, still named Veteran', (): void => {
    expect(Veteran.prototype).to.instanceof(Promotion);
    expect(Veteran.prototype).to.instanceof(UnitImprovement);
    expect(Veteran.name).to.equal('Veteran');
  });
});

describe('veteranRules', (): void => {
  ['civ1-unit', 'civ2-unit'].forEach((prefix: string): void => {
    it(`makes the same rules as before under ${prefix}'s ids`, (): void => {
      const { ruleRegistry, unitImprovementRegistry } = game(),
        previous = previousRules(prefix, unitImprovementRegistry, ruleRegistry),
        rules = veteranRules(
          { share: 0.5, prefix },
          { ruleRegistry, unitImprovementRegistry }
        );

      expect(rules.map((rule) => rule.id())).to.eql(
        previous.map((rule) => rule.id())
      );
      expect(rules.map((rule) => rule.id())).to.eql([
        `${prefix}:unit/yield/improvement/Veteran/Attack`,
        `${prefix}:unit/yield/improvement/Veteran/Defence`,
      ]);
      rules.forEach((rule) => expect(rule.constructor).to.equal(UnitYield));
      expect(rules.map((rule) => rule.priority().value())).to.eql(
        previous.map((rule) => rule.priority().value())
      );
    });

    it(`gives every unit the same yields as before under ${prefix}`, (): void => {
      const before = yieldsOf((unitImprovementRegistry, ruleRegistry) =>
          previousRules(prefix, unitImprovementRegistry, ruleRegistry)
        ),
        after = yieldsOf((unitImprovementRegistry, ruleRegistry) =>
          veteranRules({ prefix }, { ruleRegistry, unitImprovementRegistry })
        );

      expect(after).to.eql(before);
      // A veteran Catapult attacks at 9, and a veteran Musketman defends at 4.5.
      expect((after[3] as any)[0][0]).to.equal(9);
      expect((after[1] as any)[1][0]).to.equal(4.5);
    });
  });

  it('takes its share, yields and ids from the caller', (): void => {
    const rules = veteranRules({
      share: 0.25,
      yields: [Defence],
      id: (YieldType) => `custom/${YieldType.name}`,
    });

    expect(rules.map((rule) => rule.id())).to.eql(['custom/Defence']);
    expect(rules[0].descriptions()).to.eql([
      {
        type: 'promotion_yield',
        subject: Veteran,
        yield: Defence,
        value: 0.25,
        of: 'base',
      },
    ]);
    expect(veteranRuleId('x', Attack)).to.equal(
      'x:unit/yield/improvement/Veteran/Attack'
    );
  });

  it('has no ids without a prefix', (): void => {
    expect(veteranRules().map((rule) => rule.id())).to.eql([null, null]);
  });

  it('is seen by the promotion helpers', (): void => {
    const { ruleRegistry, tile, unitImprovementRegistry } = game(),
      unit = new Musketman(null, new Player(), tile, ruleRegistry);

    unitImprovementRegistry.register(new Veteran(unit));

    expect(hasPromotion(unit, Promotion, { unitImprovementRegistry })).to.true;
  });
});
