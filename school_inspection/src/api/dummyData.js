// AI generated based on the actual API

// Dummy data for the whole app, until the API layer is ready.
// Every object has the same shape as the API layer will return,
// so switching to real data means replacing the import, not the pages.
//
// dummy: false = copied from the real instance (in5320g11)
// dummy: true  = invented, must be labelled as example data in the UI

// ---------------------------------------------------------------
// IDs from DHIS2
// ---------------------------------------------------------------

export const PROGRAM = 'UxK2o06ScIe'
export const STAGE = 'eJiBjm9Rl7E'

// Data elements in the School Inspection program
export const DE = {
  classroomsTotal: 'ya5SyA5hej4',
  classroomsClean: 'XIgpDhDC4Ol',
  labAvailable: 'Nvp4hIbXrzF',
  labCondition: 'gzhjCMe7OyS',
  electricityAvailable: 'StSl5ec9ROz',
  electricityCondition: 'MH2eDd7qWxR',
  handwashingAvailable: 'n9KwS4rY2HC',
  handwashingCondition: 'ie3bFiVatHT',
  libraryAvailable: 'Y6DQqwTdhiZ',
  libraryCondition: 'IAomDvMcUDr',
  waterAvailable: 'I5QJq5pVF4N',
  waterCondition: 'SGbTS4E9ou3',
  playgroundAvailable: 'XThfmg6f2oC',
  playgroundCondition: 'JzZfwXtdL6G',
  toilets: 'I13NTyLrHBm',
  toiletsCondition: 'IVFiIObhvFO',
  antiBullying: 'nKaKsAC77ZF',
}

// The 1–4 scale (option set "Quality Condition - School Inspection")
export const CONDITION_LEVELS = [
  { code: 1, name: 'Inadequate' },
  { code: 2, name: 'Needs improvement' },
  { code: 3, name: 'Good' },
  { code: 4, name: 'Outstanding' },
]
export const conditionName = (code) =>
  CONDITION_LEVELS.find((l) => l.code === code)?.name ?? 'No data'

// ---------------------------------------------------------------
// Places
// ---------------------------------------------------------------

// The instance has no cluster level. We treat the district as the cluster.
export const DISTRICT = { id: 'RlPlK44dtoo', name: 'Banjul', dummy: false }

// School IDs, for short references in code (SCHOOLS.albion)
export const SCHOOLS = {
  albion: 'Shc3qNhrPAz',
  attaAwun: 'RVonF1pqAyH',
  bethel: 'UHeYtNeR3CM',
}

// The 3 schools that have the inspection program assigned.
// Real names and IDs. They have no coordinates or address in DHIS2,
// so location is only the district.
export const schools = [
  {
    id: SCHOOLS.albion,
    name: 'Albion LBS',
    districtId: DISTRICT.id,
    districtName: DISTRICT.name,
    ownership: 'Public',
    dummy: false,
  },
  {
    id: SCHOOLS.attaAwun,
    name: 'Atta Awun Islamic LBS',
    districtId: DISTRICT.id,
    districtName: DISTRICT.name,
    ownership: 'Private',
    dummy: false,
  },
  {
    id: SCHOOLS.bethel,
    name: 'Bethel LBS',
    districtId: DISTRICT.id,
    districtName: DISTRICT.name,
    ownership: 'Private',
    dummy: false,
  },
]
// Note: ownership is invented. The instance has an Ownership group set
// (Public / Private), but we have not checked which group each school is in.

// ---------------------------------------------------------------
// The logged-in inspector
// ---------------------------------------------------------------

export const currentUser = {
  id: 'dmyUser0001',
  name: '[Inspector name]',
  districtId: DISTRICT.id,
  districtName: DISTRICT.name,
  dummy: true,
}

// ---------------------------------------------------------------
// Census (EMIS Toolkit - Primary Tool, x0V4c4DxJHE)
// Invented figures: real census values have not been checked yet.
// Bethel has no census on purpose, to test the empty state.
// ---------------------------------------------------------------

export const census = {
  [SCHOOLS.albion]: {
    year: 2024, learners: 820, qualifiedTeachers: 24, classrooms: 22, toilets: 6, dummy: true,
  },
  [SCHOOLS.attaAwun]: {
    year: 2024, learners: 610, qualifiedTeachers: 19, classrooms: 20, toilets: 4, dummy: true,
  },
  // [SCHOOLS.bethel]: no census data
}

// ---------------------------------------------------------------
// Inspections
// status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED'
// type:   'ROUTINE' | 'FOLLOW_UP'
// The 15 Sep 2026 inspections and the 3 Sep draft match the real instance.
// ---------------------------------------------------------------

// Readable names -> DHIS2 IDs, so dummy data matches the API's format
const v = (o) => Object.fromEntries(Object.entries(o).map(([k, val]) => [DE[k], val]))

export const dummyInspections = [
  // ---------- Albion LBS: clear improvement over the year ----------
  {
    id: 'dmyAlb00001', schoolId: SCHOOLS.albion, status: 'COMPLETED', type: 'ROUTINE',
    date: '2025-09-10', plannedDate: null, dummy: true,
    values: v({
      classroomsTotal: 23, classroomsClean: 9,
      labAvailable: true, labCondition: 1,
      electricityAvailable: true, electricityCondition: 2,
      handwashingAvailable: false,
      libraryAvailable: true, libraryCondition: 2,
      waterAvailable: true, waterCondition: 2,
      playgroundAvailable: true, playgroundCondition: 2,
      toilets: 2, toiletsCondition: 1,
      antiBullying: false,
    }),
  },
  {
    id: 'dmyAlb00002', schoolId: SCHOOLS.albion, status: 'COMPLETED', type: 'FOLLOW_UP',
    date: '2026-01-20', plannedDate: null, dummy: true,
    values: v({
      classroomsTotal: 23, classroomsClean: 14,
      labAvailable: true, labCondition: 2,
      electricityAvailable: true, electricityCondition: 2,
      handwashingAvailable: true, handwashingCondition: 2,
      libraryAvailable: true, libraryCondition: 2,
      waterAvailable: true, waterCondition: 3,
      playgroundAvailable: true, playgroundCondition: 3,
      toilets: 4, toiletsCondition: 2,
      antiBullying: true,
    }),
  },
  {
    id: 'dmyAlb00003', schoolId: SCHOOLS.albion, status: 'COMPLETED', type: 'FOLLOW_UP',
    date: '2026-04-15', plannedDate: null, dummy: true,
    values: v({
      classroomsTotal: 23, classroomsClean: 18,
      labAvailable: true, labCondition: 2,
      electricityAvailable: true, electricityCondition: 3,
      handwashingAvailable: true, handwashingCondition: 3,
      libraryAvailable: true, libraryCondition: 3,
      waterAvailable: true, waterCondition: 3,
      playgroundAvailable: true, playgroundCondition: 3,
      toilets: 5, toiletsCondition: 3,
      antiBullying: true,
    }),
  },
  {
    // Real draft in the instance
    id: 'fMoaAD7UEoT', schoolId: SCHOOLS.albion, status: 'IN_PROGRESS', type: 'ROUTINE',
    date: '2026-09-03', plannedDate: null, dummy: false,
    values: v({
      classroomsTotal: 23, classroomsClean: 4,
      labAvailable: true, labCondition: 1,
      electricityAvailable: true, electricityCondition: 2,
      handwashingAvailable: true, handwashingCondition: 2,
      libraryAvailable: true, libraryCondition: 2,
      waterAvailable: true, waterCondition: 2,
      playgroundAvailable: true, playgroundCondition: 3,
      toilets: 2, toiletsCondition: 2,
      antiBullying: true,
    }),
  },
  {
    // Real inspection in the instance
    id: 'a26Q3Alb005', schoolId: SCHOOLS.albion, status: 'COMPLETED', type: 'ROUTINE',
    date: '2026-09-15', plannedDate: null, dummy: false,
    values: v({
      classroomsTotal: 23, classroomsClean: 21,
      labAvailable: true, labCondition: 3,
      electricityAvailable: true, electricityCondition: 3,
      handwashingAvailable: true, handwashingCondition: 4,
      libraryAvailable: true, libraryCondition: 3,
      waterAvailable: true, waterCondition: 4,
      playgroundAvailable: true, playgroundCondition: 4,
      toilets: 6, toiletsCondition: 3,
      antiBullying: true,
    }),
  },
  {
    id: 'dmyPlan0003', schoolId: SCHOOLS.albion, status: 'PLANNED', type: 'FOLLOW_UP',
    date: null, plannedDate: '2026-11-12', dummy: true, values: {},
  },

  // ---------- Atta Awun Islamic LBS: mostly good, handwashing slipping ----------
  {
    id: 'dmyAtt00001', schoolId: SCHOOLS.attaAwun, status: 'COMPLETED', type: 'ROUTINE',
    date: '2025-09-12', plannedDate: null, dummy: true,
    values: v({
      classroomsTotal: 20, classroomsClean: 15,
      labAvailable: true, labCondition: 2,
      electricityAvailable: true, electricityCondition: 3,
      handwashingAvailable: true, handwashingCondition: 4,
      libraryAvailable: true, libraryCondition: 2,
      waterAvailable: true, waterCondition: 3,
      playgroundAvailable: true, playgroundCondition: 3,
      toilets: 4, toiletsCondition: 2,
      antiBullying: true,
    }),
  },
  {
    id: 'dmyAtt00002', schoolId: SCHOOLS.attaAwun, status: 'COMPLETED', type: 'FOLLOW_UP',
    date: '2026-02-03', plannedDate: null, dummy: true,
    values: v({
      classroomsTotal: 20, classroomsClean: 17,
      labAvailable: true, labCondition: 3,
      electricityAvailable: true, electricityCondition: 3,
      handwashingAvailable: true, handwashingCondition: 3,
      libraryAvailable: true, libraryCondition: 3,
      waterAvailable: true, waterCondition: 4,
      playgroundAvailable: true, playgroundCondition: 3,
      toilets: 5, toiletsCondition: 3,
      antiBullying: true,
    }),
  },
  {
    // Real inspection in the instance
    id: 'c26Q3Att005', schoolId: SCHOOLS.attaAwun, status: 'COMPLETED', type: 'ROUTINE',
    date: '2026-09-15', plannedDate: null, dummy: false,
    values: v({
      classroomsTotal: 20, classroomsClean: 19,
      labAvailable: true, labCondition: 4,
      electricityAvailable: true, electricityCondition: 4,
      handwashingAvailable: true, handwashingCondition: 3,
      libraryAvailable: true, libraryCondition: 3,
      waterAvailable: true, waterCondition: 4,
      playgroundAvailable: true, playgroundCondition: 4,
      toilets: 5, toiletsCondition: 3,
      antiBullying: true,
    }),
  },
  {
    id: 'dmyPlan0002', schoolId: SCHOOLS.attaAwun, status: 'PLANNED', type: 'ROUTINE',
    date: null, plannedDate: '2026-11-25', dummy: true, values: {},
  },

  // ---------- Bethel LBS: ups and downs, one gap in the data ----------
  {
    id: 'dmyBet00001', schoolId: SCHOOLS.bethel, status: 'COMPLETED', type: 'ROUTINE',
    date: '2025-10-01', plannedDate: null, dummy: true,
    values: v({
      classroomsTotal: 18, classroomsClean: 12,
      labAvailable: false,
      electricityAvailable: true, electricityCondition: 3,
      handwashingAvailable: true, handwashingCondition: 2,
      libraryAvailable: true, libraryCondition: 3,
      waterAvailable: true, waterCondition: 2,
      playgroundAvailable: true, playgroundCondition: 2,
      toilets: 3, toiletsCondition: 2,
      antiBullying: false,
    }),
  },
  {
    // Missing library and playground values on purpose: tests empty states
    id: 'dmyBet00002', schoolId: SCHOOLS.bethel, status: 'COMPLETED', type: 'FOLLOW_UP',
    date: '2026-03-10', plannedDate: null, dummy: true,
    values: v({
      classroomsTotal: 18, classroomsClean: 10,
      labAvailable: true, labCondition: 2,
      electricityAvailable: true, electricityCondition: 2,
      handwashingAvailable: true, handwashingCondition: 3,
      waterAvailable: true, waterCondition: 3,
      toilets: 4, toiletsCondition: 2,
      antiBullying: true,
    }),
  },
  {
    // Real inspection in the instance
    id: 'b26Q3Bet005', schoolId: SCHOOLS.bethel, status: 'COMPLETED', type: 'ROUTINE',
    date: '2026-09-15', plannedDate: null, dummy: false,
    values: v({
      classroomsTotal: 18, classroomsClean: 16,
      labAvailable: true, labCondition: 3,
      electricityAvailable: true, electricityCondition: 4,
      handwashingAvailable: true, handwashingCondition: 3,
      libraryAvailable: true, libraryCondition: 3,
      waterAvailable: true, waterCondition: 4,
      playgroundAvailable: true, playgroundCondition: 3,
      toilets: 5, toiletsCondition: 3,
      antiBullying: true,
    }),
  },
  {
    id: 'dmyPlan0001', schoolId: SCHOOLS.bethel, status: 'PLANNED', type: 'FOLLOW_UP',
    date: null, plannedDate: '2026-11-18', dummy: true, values: {},
  },
]

// ---------------------------------------------------------------
// Goals / priority areas, one entry per completed inspection
// (will live in the dataStore: school-inspection-goals/{inspectionId})
// item = the condition data element; target = the 1–4 code to reach
// ---------------------------------------------------------------

export const goals = {
  a26Q3Alb005: {
    version: 1, inspectionId: 'a26Q3Alb005', schoolId: SCHOOLS.albion,
    goals: [
      { item: DE.labCondition, target: 4, comment: 'Repair the broken computers' },
      { item: DE.toiletsCondition, target: 4, comment: 'Daily cleaning schedule' },
    ],
    approvedBy: '[Head teacher name]', approvedAt: '2026-09-15', dummy: true,
  },
  c26Q3Att005: {
    version: 1, inspectionId: 'c26Q3Att005', schoolId: SCHOOLS.attaAwun,
    goals: [
      { item: DE.handwashingCondition, target: 4, comment: 'Replace the broken taps' },
    ],
    approvedBy: '[Head teacher name]', approvedAt: '2026-09-15', dummy: true,
  },
  b26Q3Bet005: {
    version: 1, inspectionId: 'b26Q3Bet005', schoolId: SCHOOLS.bethel,
    goals: [
      { item: DE.playgroundCondition, target: 4, comment: 'Remove rubbish from the yard' },
      { item: DE.handwashingCondition, target: 4, comment: '' },
    ],
    approvedBy: '[Head teacher name]', approvedAt: '2026-09-15', dummy: true,
  },
}

// ---------------------------------------------------------------
// Helpers: same names the API hooks will use, so pages can switch later
// ---------------------------------------------------------------

export const getSchool = (schoolId) => schools.find((s) => s.id === schoolId) ?? null

export const inspectionsForSchool = (inspections, schoolId) =>
  inspections.filter((i) => i.schoolId === schoolId)

// Latest completed inspection for a school, or undefined
export const latestCompleted = (inspections, schoolId) =>
  inspections
    .filter((i) => i.schoolId === schoolId && i.status === 'COMPLETED')
    .sort((a, b) => b.date.localeCompare(a.date))[0]

// Chart helper: one point per completed inspection, oldest first.
// Inspections without a value for the field are skipped.
export const conditionHistory = (inspections, schoolId, dataElementId) =>
  inspections
    .filter((i) => i.schoolId === schoolId && i.status === 'COMPLETED')
    .filter((i) => i.values[dataElementId] !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((i) => ({ date: i.date, value: i.values[dataElementId], dummy: i.dummy }))

export const conditionsHistory = (inspections, schoolId, dataElementIds) =>
  inspections
    .filter((i) => i.schoolId === schoolId && i.status === 'COMPLETED')
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((i) => {
      const row = { date: i.date }
      dataElementIds.forEach((id) => {
        row[id] = i.values[id]
      })
      return row
    })

export const censusFor = (schoolId) => census[schoolId] ?? null

export const goalsFor = (inspectionId) => goals[inspectionId] ?? null