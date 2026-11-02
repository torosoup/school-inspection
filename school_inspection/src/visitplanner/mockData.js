// Mock-data – byttes ut med useDataQuery mot API-et senere

export const DISTRICT = "Banjul";

export const LOCATIONS = ["Banjul", "Kanifing", "Brikama", "Mansakonko"];

export const REASONS = [
  "Follow-up due",
  "Unfinished",
  "No previous inspection",
  "Routine due",
];

export const INSPECTION_TYPES = ["Follow-up", "Routine"];

const SCHOOL_NAMES = [
  "Atta Awun Islamic LBS",
  "Albion LBS",
  "Bundung Lower Basic",
  "Campama LBS",
  "Crab Island Upper Basic",
  "Gambia High School",
  "Half Die LBS",
  "Kanifing East LBS",
  "Latrikunda Sabiji LBS",
  "Muslim Upper Basic",
  "New Jeshwang LBS",
  "St. Mary's LBS",
  "Tallinding LBS",
  "Wellingara LBS",
];

export const SCHOOLS = Array.from({ length: 42 }, (_, i) => ({
  id: `school-${i}`,
  name: SCHOOL_NAMES[i % SCHOOL_NAMES.length],
  lastInspection:
    i % 7 === 3 ? "" : `2026-09-${String(15 - (i % 10)).padStart(2, "0")}`,
  reason:
    i % 7 === 3
      ? "No previous inspection"
      : REASONS[i % 4 === 2 ? 3 : i % 4 === 1 ? 1 : 0],
}));

export function mockInspections(schoolId) {
  if (!schoolId) return [];
  const seed = Number(schoolId.split("-")[1]) || 0;
  return Array.from({ length: 23 }, (_, i) => ({
    id: `${schoolId}-insp-${i}`,
    type: i === 1 ? "Routine" : INSPECTION_TYPES[(i + seed) % 3 === 0 ? 1 : 0],
    date: `2026-09-${String(15 - (i % 14)).padStart(2, "0")}`,
    status: i === 0 ? "Planned" : i === 1 ? "Unfinished" : "Complete",
  }));
}
