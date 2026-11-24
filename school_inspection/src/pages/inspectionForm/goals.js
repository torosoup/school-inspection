import { AREAS, areaFields } from "../../inspectionRules/areas";

// The goals as they are shown and saved. A goal whose switch is off is the same as now,
// so it always follows the latest answers. A goal whose switch is on keeps the inspector's own values.
export function combineGoals(values, ownGoals, goalAreaIds) {
  const result = { ...values };
  AREAS.forEach((area) => {
    if (goalAreaIds.includes(area.id)) {
      areaFields(area).forEach((field) => {
        result[field] = ownGoals[field];
      });
    }
  });
  return result;
}

// What a follow-up's goals start from and are compared with: this follow-up's answers for
// the areas it checked, and the last known answers for the areas it didn't cover
export function followUpGoalBase(values, lastKnownValues, checkedAreas) {
  const result = { ...lastKnownValues };
  checkedAreas.forEach((area) => {
    areaFields(area).forEach((field) => {
      result[field] = values[field];
    });
  });
  return result;
}
