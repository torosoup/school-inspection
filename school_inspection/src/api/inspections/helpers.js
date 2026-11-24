import { isValidCondition } from "../constants";

// Helpers for a list of inspections from useInspections(). They don't call DHIS2.

export function inspectionsForSchool(inspections, schoolId) {
  return inspections.filter((i) => i.schoolId === schoolId);
}

// The school's newest completed inspection, or undefined
export function latestCompleted(inspections, schoolId) {
  return inspectionsForSchool(inspections, schoolId)
    .filter((i) => i.status === "COMPLETED")
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

// The school's completed inspection before this one, or undefined
export function previousCompleted(inspections, inspection) {
  return inspectionsForSchool(inspections, inspection.schoolId)
    .filter((i) => i.status === "COMPLETED" && i.id !== inspection.id && i.date <= inspection.date)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

// The school's newest completed routine inspection before this one, or undefined.
// A follow-up only checks a few areas, so the last routine inspection has answers for all of them.
export function latestRoutine(inspections, inspection) {
  return inspectionsForSchool(inspections, inspection.schoolId)
    .filter(
      (i) =>
        i.status === "COMPLETED" &&
        i.type === "ROUTINE" &&
        i.id !== inspection.id &&
        i.date <= inspection.date,
    )
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

// The newest known answers for every area at this inspection: the last routine inspection's,
// updated with the previous inspection's and then this one's. A follow-up only has answers for a few areas.
export function knownValues(inspections, inspection) {
  const routine = latestRoutine(inspections, inspection);
  const previous = previousCompleted(inspections, inspection);
  return { ...(routine?.values ?? {}), ...(previous?.values ?? {}), ...inspection.values };
}

// For charts: one row per completed inspection, oldest first.
// Each row looks like { date, [data element id]: value, ... }
// Values outside 1–4 are left out (see invalidConditions)
export function conditionsHistory(inspections, schoolId, dataElementIds) {
  return inspectionsForSchool(inspections, schoolId)
    .filter((i) => i.status === "COMPLETED")
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((i) => {
      const row = { date: i.date };
      dataElementIds.forEach((id) => {
        const value = i.values[id];
        row[id] = isValidCondition(value) ? value : undefined;
      });
      return row;
    });
}

// The condition values outside 1–4, oldest first.
// Each one looks like { date, id, value }
export function invalidConditions(inspections, schoolId, dataElementIds) {
  const found = [];
  inspectionsForSchool(inspections, schoolId)
    .filter((i) => i.status === "COMPLETED")
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((i) => {
      dataElementIds.forEach((id) => {
        const value = i.values[id];
        if (value !== undefined && !isValidCondition(value)) {
          found.push({ date: i.date, id, value });
        }
      });
    });
  return found;
}
