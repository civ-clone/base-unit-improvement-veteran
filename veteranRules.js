"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.veteranRules = exports.veteranRuleId = void 0;
const Yields_1 = require("@civ-clone/core-unit/Yields");
const effects_1 = require("@civ-clone/core-unit-promotion/effects");
const Veteran_1 = require("./UnitImprovements/Veteran");
/** The id `veteranRules` gives the rule for `YieldType` under `prefix`. */
const veteranRuleId = (prefix, YieldType) => `${prefix}:unit/yield/improvement/${Veteran_1.default.name}/${YieldType.name}`;
exports.veteranRuleId = veteranRuleId;
/**
 * A veteran's effect: for each of `yields`, a unit `Yield` rule (core-unit-promotion's `promotionYield`) adding `share`
 *  of the unit type's base value to a unit that is a `Veteran`, named `Veteran`. One rule per yield, in the order
 *  given.
 */
const veteranRules = ({ share = 0.5, yields = [Yields_1.Attack, Yields_1.Defence], prefix, id = prefix === undefined
    ? undefined
    : (YieldType) => (0, exports.veteranRuleId)(prefix, YieldType), } = {}, dependencies = {}) => yields.map((YieldType) => (0, effects_1.promotionYield)({
    id: id === null || id === void 0 ? void 0 : id(YieldType),
    Promotion: Veteran_1.default,
    share,
    Yield: YieldType,
}, dependencies));
exports.veteranRules = veteranRules;
exports.default = exports.veteranRules;
//# sourceMappingURL=veteranRules.js.map