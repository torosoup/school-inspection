import { isValidCondition } from "../../api/constants";
import { AREAS, isPresent } from "../../inspectionRules/areas";

export const MAX_COUNT = 999;
export const COUNT_ERROR = `Whole number from 0 to ${MAX_COUNT}`;
export const CONDITION_COUNT_ERROR = "Can't be more than the total";
export const CONDITION_ERROR = "Choose a condition";
export const MISSING_CLEAN_ERROR = "Fill in how many are clean and secure";

// Counts must be whole numbers from 0 to MAX_COUNT
export function isValidCount(count) {
  return /^\d+$/.test(String(count)) && Number(count) <= MAX_COUNT;
}

// The hint under the form while some fields are still empty
export function fieldsLeftText(count) {
  return count === 1 ? "1 field left to fill in" : `${count} fields left to fill in`;
}

// A condition count (like clean classrooms) must be a valid count and not more than the total.
// Returns the error message, or undefined when the value is fine.
export function conditionCountError(condition, total) {
  if (!isValidCount(condition)) {
    return COUNT_ERROR;
  }
  if (Number(condition) > Number(total)) {
    return CONDITION_COUNT_ERROR;
  }
  return undefined;
}

// True if a present area still has no condition or clean count.
// An empty field isn't marked red, but it must be filled in before Review and Finish.
export function hasEmptyField(area, values) {
  const field = area.condition ?? area.cleanCount;
  if (!field || !isPresent(area, values)) {
    return false;
  }
  return values[field] === undefined || values[field] === "";
}

// How many fields of these areas are still empty
export function countEmptyFields(values, areas) {
  return areas.filter((area) => hasEmptyField(area, values)).length;
}

// True if a field of these areas has a wrong value (marked red), not only an empty one
export function hasWrongValues(values, areas) {
  return areas.some((area) => isInvalid(area, values) && !hasEmptyField(area, values));
}

// values is the inspection's values or the goals, since both have the shape { [data element id]: value }
export function isInvalid(area, values) {
  if (area.count && !isValidCount(values[area.count])) {
    return true;
  }
  // A present area must have a condition
  if (area.condition && isPresent(area, values) && !isValidCondition(values[area.condition])) {
    return true;
  }
  return Boolean(
    area.cleanCount &&
    isPresent(area, values) &&
    conditionCountError(values[area.cleanCount], values[area.count]),
  );
}

// The ids of these areas that are empty now
export function emptyAreaIds(answers, areas) {
  return areas.filter((area) => hasEmptyField(area, answers)).map((area) => area.id);
}

// How many of the areas remembered at the click are still empty
export function stillMissing(ids, answers) {
  return AREAS.filter((area) => ids.includes(area.id) && hasEmptyField(area, answers)).length;
}
