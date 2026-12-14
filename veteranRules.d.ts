import { PromotionEffectDependencies } from '@civ-clone/core-unit-promotion/effects';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import YieldValue from '@civ-clone/core-yield/Yield';
export interface VeteranRulesOptions {
  /** The share of the unit type's base value a veteran adds: 0.5, half as much again, by default. */
  share?: number;
  /** The yields it adds to: `Attack` and `Defence` by default. */
  yields?: (typeof YieldValue)[];
  /**
   * The prefix of the rules' ids, `<prefix>:unit/yield/improvement/Veteran/<Yield>`, as base-unit-yield's
   *  `unitYieldRules` and civ1-unit name them. Without it (or `id`), the rules have no id.
   */
  prefix?: string;
  /** Each yield's rule id, in place of `prefix`'s. */
  id?: (YieldType: typeof YieldValue) => string;
}
/** The id `veteranRules` gives the rule for `YieldType` under `prefix`. */
export declare const veteranRuleId: (
  prefix: string,
  YieldType: typeof YieldValue
) => string;
/**
 * A veteran's effect: for each of `yields`, a unit `Yield` rule (core-unit-promotion's `promotionYield`) adding `share`
 *  of the unit type's base value to a unit that is a `Veteran`, named `Veteran`. One rule per yield, in the order
 *  given.
 */
export declare const veteranRules: (
  { share, yields, prefix, id }?: VeteranRulesOptions,
  dependencies?: PromotionEffectDependencies
) => UnitYield[];
export default veteranRules;
