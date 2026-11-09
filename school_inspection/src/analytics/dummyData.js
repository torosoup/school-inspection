// Dummy inspection history for charts and demos. AI generated

// Data element IDs from the School Inspection program (UxK2o06ScIe)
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

export const SCHOOLS = {
  albion: 'Shc3qNhrPAz',
  attaAwun: 'RVonF1pqAyH',
  bethel: 'UHeYtNeR3CM',
}

// Builds a values object from readable keys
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

  // ---------- Not completed: should NOT appear in charts ----------
  {
    // Real draft in the instance
    id: 'fMoaAD7UEoT', schoolId: SCHOOLS.albion, status: 'IN_PROGRESS', type: 'ROUTINE',
    date: '2026-09-03', plannedDate: null, dummy: false,
    values: v({ classroomsTotal: 23, classroomsClean: 4, labCondition: 1 }),
  },
  {
    id: 'dmyPlan0001', schoolId: SCHOOLS.bethel, status: 'PLANNED', type: 'FOLLOW_UP',
    date: null, plannedDate: '2026-11-18', dummy: true, values: {},
  },
  {
    id: 'dmyPlan0002', schoolId: SCHOOLS.attaAwun, status: 'PLANNED', type: 'ROUTINE',
    date: null, plannedDate: '2026-11-25', dummy: true, values: {},
  },
]

// Chart helper: one point per completed inspection, oldest first.
// Inspections without a value for the field are skipped.
export const conditionHistory = (inspections, schoolId, dataElementId) =>
  inspections
    .filter((i) => i.schoolId === schoolId && i.status === 'COMPLETED')
    .filter((i) => i.values[dataElementId] !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((i) => ({ date: i.date, value: i.values[dataElementId], dummy: i.dummy }))

// Example:
// conditionHistory(dummyInspections, SCHOOLS.albion, DE.labCondition)
// -> [{ date: '2025-09-10', value: 1 }, { date: '2026-01-20', value: 2 },
//     { date: '2026-04-15', value: 2 }, { date: '2026-09-15', value: 3 }]