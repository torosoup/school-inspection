import { useContext } from "react";
import { useDataQuery } from "@dhis2/app-runtime";
import { DE, DISTRICT, PROGRAM_ID } from "../constants";
import { DataContext } from "../DataContext";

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

// Loads all inspections in the district, with their type from inspectionTypes.
// Only DataProvider calls this; pages use useInspections().
export function useLoadInspections(inspectionTypes) {
  const { data, loading, error, refetch } = useDataQuery(inspectionsQuery);
  const { getType, loading: typesLoading, refetch: refetchTypes } = inspectionTypes;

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

/** @returns {{ inspections: Inspection[], loading: boolean, error: any, refetch: Function }} */
// All inspections in the district, with their type from the dataStore
export function useInspections() {
  return useContext(DataContext).inspections;
}
