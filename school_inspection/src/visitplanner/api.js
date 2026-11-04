
export const PROGRAM_ID = "UxK2o06ScIe"; // "School Inspection" (event-program)

export const SCHOOL_LEVEL = 4;
export const DEFAULT_DISTRICT = "Banjul";

export const districtsQuery = {
  districts: {
    resource: "organisationUnits",
    params: {
      fields: "id,displayName",
      filter: "level:eq:3",
      order: "displayName:asc",
      paging: false,
    },
  },
};

// TODO
// from the mockup - guessing this is everything we should need??
export const INSPECTION_AREAS = [
  { label: "Computer lab for learners", present: "Nvp4hIbXrzF", condition: "gzhjCMe7OyS" },
  { label: "Electricity supply", present: "StSl5ec9ROz", condition: "MH2eDd7qWxR" },
  { label: "Handwashing facilities", present: "n9KwS4rY2HC", condition: "ie3bFiVatHT" },
  { label: "School library", present: "Y6DQqwTdhiZ", condition: "IAomDvMcUDr" },
  { label: "Number of classrooms", present: "ya5SyA5hej4" },
  { label: "Classrooms that are clean and secure", present: "XIgpDhDC4Ol" },
  { label: "Clean water to drink for learners", present: "I5QJq5pVF4N", condition: "SGbTS4E9ou3" },
  { label: "Playground or yard", present: "XThfmg6f2oC", condition: "JzZfwXtdL6G" },
  { label: "Toilets", present: "I13NTyLrHBm", condition: "IVFiIObhvFO" },
  { label: "Anti-bullying policies and intervention for learners", present: "nKaKsAC77ZF" },
];

// Assumption: there is 5 degrees of conditions.
export const CONDITION_LABELS = {
  1: "Horrible",
  2: "Inadequate",
  3: "Needs improvement",
  4: "Good",
  5: "Outstanding",
};


export const schoolsQuery = {
  schools: {
    resource: "organisationUnits",
    params: ({ districtName }) => ({
      fields: "id,displayName,parent[id,displayName]",
      filter: [`level:eq:${SCHOOL_LEVEL}`, `parent.name:eq:${districtName}`],
      order: "displayName:asc",
      paging: false,
    }),
  },
};


export const inspectionsQuery = {
  events: {
    resource: "tracker/events",
    params: ({ orgUnit }) => ({
      program: PROGRAM_ID,
      orgUnit,
      orgUnitMode: "DESCENDANTS",
      fields:
        "event,orgUnit,status,occurredAt,scheduledAt,dataValues[dataElement,value]",
      pageSize: 1000,
    }),
  },
};

// TODO
// tracker/events svarer med "instances" (v41+) eller "events" (v40)
export function eventList(data) {
  return data?.events?.instances ?? data?.events?.events ?? [];
}
