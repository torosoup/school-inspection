import { FOLLOW_UP_MONTHS, INSPECTION_STATUS } from "../api/constants";
import { addMonths, today } from "../utils/dates";
import { areasWithGoals } from "./standards";

// When a school gets a follow-up. Every page uses these, so the rule is the same everywhere.
// See "Routine vs. Follow-up" in the main README.

// True if the inspection set at least one goal that asks for a change.
// Those goals are the reason for a follow-up. goals is null when none were saved.
export function hasGoalsToCheck(inspection, goals) {
  return areasWithGoals(inspection.values, goals).length > 0;
}

// The latest date for the follow-up: six months after the inspection
export function followUpDeadline(inspection) {
  return addMonths(inspection.date, FOLLOW_UP_MONTHS);
}

// True once the deadline has passed. On the deadline day itself, a follow-up can still be planned.
export function followUpDeadlinePassed(inspection) {
  return today() > followUpDeadline(inspection);
}

// A follow-up for the same school, planned or started after this inspection, or undefined
export function findPlannedFollowUp(inspections, inspection) {
  return inspections.find(
    (i) =>
      i.schoolId === inspection.schoolId &&
      i.type === "FOLLOW_UP" &&
      i.status !== INSPECTION_STATUS.COMPLETED &&
      i.date > inspection.date,
  );
}
