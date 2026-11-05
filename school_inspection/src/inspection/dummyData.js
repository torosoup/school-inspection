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
