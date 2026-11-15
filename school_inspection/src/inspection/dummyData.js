export const INSPECTION_TYPES = ["Routine", "Follow-up"];

const SCHOOLS = ["Albion LBS", "Atta Awun Islamic LBS", "Bethel LBS"];
const ROW_COUNT = 20;

// Creates dummy rows with evenly spaced dates (a negative daysBetweenRows goes backwards)
function createDummyRows(idPrefix, firstDate, daysBetweenRows) {
  const rows = [];

  for (let i = 0; i < ROW_COUNT; i++) {
    const date = new Date(firstDate);
    date.setDate(date.getDate() + i * daysBetweenRows);

    rows.push({
      id: `${idPrefix}${i + 1}`,
      school: SCHOOLS[i % SCHOOLS.length],
      type: INSPECTION_TYPES[i % INSPECTION_TYPES.length],
      date: date.toISOString().slice(0, 10),
    });
  }

  return rows;
}

export const UPCOMING_INSPECTIONS = createDummyRows("upcoming", "2026-11-09", 2);
export const UNFINISHED_INSPECTIONS = createDummyRows("unfinished", "2026-11-03", -1);
export const COMPLETED_INSPECTIONS = createDummyRows("completed", "2026-10-15", -5);

// Dummy data for the inspection form, replace with data from the DHIS2 API later.
// area.id will be the dataElement id (placeholder ids for now).
// Areas with a conditionSuffix have a count as their condition, like in visitplanner/api.js.
export const DUMMY_SCHOOL = { name: "Atta Awun Islamic LBS", district: "A district" };

export const DUMMY_AREAS = [
  { id: "de_computerLab", name: "Computer lab for learners", type: "Learning", usesCount: false, present: true, count: 1, condition: "Outstanding", comment: "" },
  { id: "de_electricity", name: "Electricity supply", type: "Facilities", usesCount: false, present: true, count: 1, condition: "Good", comment: "" },
  { id: "de_handwashing", name: "Handwashing facilities", type: "Facilities", usesCount: false, present: true, count: 1, condition: "Outstanding", comment: "" },
  { id: "de_library", name: "School library", type: "Learning", usesCount: false, present: true, count: 1, condition: "Outstanding", comment: "" },
  { id: "de_classrooms", name: "Classrooms", type: "Facilities", usesCount: true, conditionSuffix: "clean and secure", present: true, count: 10, condition: 8, comment: "Very good!" },
  { id: "de_water", name: "Clean water to drink for learners", type: "Facilities", usesCount: false, present: true, count: 1, condition: "Needs Improvements", comment: "" },
  { id: "de_playground", name: "Playground or yard", type: "Safety", usesCount: false, present: true, count: 1, condition: "Inadequate", comment: "" },
  { id: "de_toilets", name: "Toilets", type: "Facilities", usesCount: true, present: true, count: 10, condition: "Outstanding", comment: "" },
  { id: "de_antiBullying", name: "Anti-bullying policies and intervention for learners", type: "Safety", usesCount: false, present: false, count: 0, condition: "", comment: "" },
];

export const DUMMY_PREVIOUS_AREAS = DUMMY_AREAS.map((area) => ({
  ...area,
  ...(area.id === "de_computerLab" ? { condition: "Needs Improvements" } : {}),
  ...(area.id === "de_water" ? { condition: "Outstanding" } : {}),
  ...(area.id === "de_classrooms" ? { condition: 9 } : {}),
  ...(area.id === "de_antiBullying" ? { present: true, condition: "Good" } : {}),
}));
