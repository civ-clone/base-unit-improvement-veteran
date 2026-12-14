# base-unit-improvement-veteran

The Veteran promotion: what a unit gains from Barracks or a win, and the rules that give it half as much again of its
attack and defence. A library: nothing registers on import.

## API

- `UnitImprovements` / `UnitImprovements/Veteran`: `Veteran`, a core-unit-promotion `Promotion` (and so a
  `UnitImprovement`). Its class name, `Veteran`, is what saves record, so it stays as it is.
- `veteranRules({ share = 0.5, yields = [Attack, Defence], prefix?, id? }, { ruleRegistry, unitImprovementRegistry })`:
  a veteran's effect, one core-unit `Yield` rule per yield (core-unit-promotion's `promotionYield`). A unit with
  `Veteran` gains `share` of its type's base value (`BaseYield`), named `Veteran`.
  - With `prefix`, each rule's id is `<prefix>:unit/yield/improvement/Veteran/<Yield>` (`veteranRuleId`), the ids
    civ1-unit and base-unit-yield's `unitYieldRules` give a veteran's rules, so a rule set adopting it keeps its ids.
    `id(Yield)` names them otherwise; with neither, they have none.
  - The rules are the same as those: the same criteria, the same value added under the same name, in the same order
    (attack, then defence). Each is also described as `{ type: 'promotion_yield', subject: Veteran, yield, value:
    share, of: 'base' }`.
