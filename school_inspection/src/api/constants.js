// IDs from our DHIS2 instance (research.im.dhis2.org/in5320g11)

export const PROGRAM_ID = "UxK2o06ScIe"; // "School Inspection" (event program)

// The program's only stage. Every saved event must say which stage it belongs to.
export const PROGRAM_STAGE_ID = "eJiBjm9Rl7E";

export const SCHOOL_LEVEL = 4;

// The instance has no cluster level, so we use the district as the cluster
export const DISTRICT = { id: "RlPlK44dtoo", name: "Banjul" };

// Data elements in the School Inspection program
export const DE = {
  classroomsTotal: "ya5SyA5hej4",
  classroomsClean: "XIgpDhDC4Ol",
  labAvailable: "Nvp4hIbXrzF",
  labCondition: "gzhjCMe7OyS",
  electricityAvailable: "StSl5ec9ROz",
  electricityCondition: "MH2eDd7qWxR",
  handwashingAvailable: "n9KwS4rY2HC",
  handwashingCondition: "ie3bFiVatHT",
  libraryAvailable: "Y6DQqwTdhiZ",
  libraryCondition: "IAomDvMcUDr",
  waterAvailable: "I5QJq5pVF4N",
  waterCondition: "SGbTS4E9ou3",
  playgroundAvailable: "XThfmg6f2oC",
  playgroundCondition: "JzZfwXtdL6G",
  toilets: "I13NTyLrHBm",
  toiletsCondition: "IVFiIObhvFO",
  antiBullying: "nKaKsAC77ZF",
};

// The 1–4 scale used by all condition fields
export const CONDITION_LABELS = {
  1: "Inadequate",
  2: "Needs improvement",
  3: "Good",
  4: "Outstanding",
};

// The statuses an inspection (DHIS2 event) can have
export const INSPECTION_STATUS = {
  SCHEDULE: "SCHEDULE",
  OVERDUE: "OVERDUE",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
};

// An inspection's type is stored as a code, and pages show this label
export const INSPECTION_TYPE_LABELS = {
  ROUTINE: "Routine",
  FOLLOW_UP: "Follow-up",
};

// From the requirements: a follow-up is for a school inspected within the last six months
export const FOLLOW_UP_MONTHS = 6;

// DHIS2 does not stop other values (like 5), so check before using one
export function isValidCondition(value) {
  return Number.isInteger(value) && value >= 1 && value <= 4;
}
