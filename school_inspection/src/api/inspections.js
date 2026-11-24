import { useDataQuery } from "@dhis2/app-runtime";
import { DE, DISTRICT, PROGRAM_ID, isValidCondition } from "./constants";
import { useInspectionTypes } from "./dataStore/inspectionTypes";

// All inspections (events) for every school in the district
const inspectionsQuery = {
  events: {
    resource: "tracker/events",
    params: {
      program: PROGRAM_ID,
      orgUnit: DISTRICT.id,
      orgUnitMode: "DESCENDANTS",
      fields:
        "event,orgUnit,status,occurredAt,scheduledAt,dataValues[dataElement,value]",
      paging: false,
    },
  },
};

// DHIS2 sends every value as text, so "3" becomes 3 and "true" becomes true
function toValue(text) {
  if (text === "true") return true;
  if (text === "false") return false;
  if (text !== "" && !isNaN(text)) return Number(text);
  return text;
}

// The opposite of toValue: our values -> the dataValues DHIS2 expects.
// Every data element is sent. A missing answer is sent as null, so DHIS2 removes the old value.
export function toDataValues(values) {
  return Object.values(DE).map((dataElement) => ({
    dataElement,
    value: values[dataElement] === undefined ? null : String(values[dataElement]),
  }));
}

// One DHIS2 event -> one inspection in the shape our pages use
function toInspection(event, getType) {
  const dateTime = event.occurredAt ?? event.scheduledAt ?? "";

  const values = {};
  (event.dataValues ?? []).forEach(({ dataElement, value }) => {
    values[dataElement] = toValue(value);
  });

  return {
    id: event.event,
    schoolId: event.orgUnit,
    status: event.status, // SCHEDULE, OVERDUE, ACTIVE or COMPLETED
    type: getType(event.event), // ROUTINE or FOLLOW_UP
    date: dateTime.slice(0, 10), // "2026-09-15"
    time: dateTime.slice(11, 16), // "09:00"
    values, // { [data element id]: value }
    // The dates as DHIS2 sends them, so a save can send them back unchanged
    occurredAt: event.occurredAt, // for a planned visit, DHIS2 sends the planned date
    scheduledAt: event.scheduledAt,
  };
}

/**
 * @typedef {Object} Inspection
 * @property {string} id
 * @property {string} schoolId
 * @property {string} status   SCHEDULE, OVERDUE, ACTIVE or COMPLETED
 * @property {string} type     ROUTINE or FOLLOW_UP
 * @property {string} date     "2026-09-15"
 * @property {string} time     "09:00"
 * @property {Object} values   { [data element id]: value }
 * @property {string} [occurredAt]  as DHIS2 sends it (the planned date for a planned visit)
 * @property {string} [scheduledAt] as DHIS2 sends it
 */

/** @returns {{ inspections: Inspection[], loading: boolean, error: any, refetch: Function }} */
// All inspections in the district, with their type from the dataStore
export function useInspections() {
  const { data, loading, error, refetch } = useDataQuery(inspectionsQuery);
  const { getType, loading: typesLoading, refetch: refetchTypes } = useInspectionTypes();

  // With paging: false, DHIS2 puts the list in "events" (with paging it's "instances")
  const events = data?.events?.events ?? data?.events?.instances ?? [];
  const inspections = events.map((event) => toInspection(event, getType));

  // Reloads the types too, so a newly planned follow-up isn't shown as routine.
  // Returns a promise, so callers can wait until both are loaded.
  function refetchAll() {
    return Promise.all([refetch(), refetchTypes()]);
  }

  return { inspections, loading: loading || typesLoading, error, refetch: refetchAll };
}

// ---------- Helpers ----------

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
      (i) => i.status === "COMPLETED" && i.type === "ROUTINE" && i.id !== inspection.id && i.date <= inspection.date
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
