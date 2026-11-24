import { DE } from "../../../api/constants";

export const CLEAN_TEXT = "clean and secure";

// Each area is one row in the form. The other fields are the data element IDs that hold its answers:
// available (Yes/No), count (a number), condition (1–4) and cleanCount (how many are clean)
export const AREAS = [
  {
    id: "lab",
    name: "Computer lab for learners",
    type: "Learning",
    available: DE.labAvailable,
    condition: DE.labCondition,
  },
  {
    id: "electricity",
    name: "Electricity supply",
    type: "Facilities",
    available: DE.electricityAvailable,
    condition: DE.electricityCondition,
  },
  {
    id: "handwashing",
    name: "Handwashing facilities",
    type: "Facilities",
    available: DE.handwashingAvailable,
    condition: DE.handwashingCondition,
  },
  {
    id: "library",
    name: "School library",
    type: "Learning",
    available: DE.libraryAvailable,
    condition: DE.libraryCondition,
  },
  {
    id: "classrooms",
    name: "Classrooms",
    type: "Facilities",
    count: DE.classroomsTotal,
    cleanCount: DE.classroomsClean,
  },
  {
    id: "water",
    name: "Clean water to drink for learners",
    type: "Facilities",
    available: DE.waterAvailable,
    condition: DE.waterCondition,
  },
  {
    id: "playground",
    name: "Playground or yard",
    type: "Safety",
    available: DE.playgroundAvailable,
    condition: DE.playgroundCondition,
  },
  {
    id: "toilets",
    name: "Toilets",
    type: "Facilities",
    count: DE.toilets,
    condition: DE.toiletsCondition,
  },
  {
    id: "antiBullying",
    name: "Anti-bullying policies and intervention for learners",
    type: "Safety",
    available: DE.antiBullying,
  },
];

// An area is present if its Yes/No is true, or its count is above 0
export function isPresent(area, values) {
  if (area.available) {
    return values[area.available] === true;
  }
  return Number(values[area.count]) > 0;
}

// A copy of the values without the conditions of areas that aren't present.
// The form hides those conditions, so saving removes them too.
export function valuesToSave(values) {
  const result = { ...values };
  AREAS.forEach((area) => {
    if (!isPresent(area, values)) {
      if (area.condition) {
        delete result[area.condition];
      }
      if (area.cleanCount) {
        delete result[area.cleanCount];
      }
    }
  });
  return result;
}

// The data elements that hold one area's answers
export function areaFields(area) {
  return [area.available, area.count, area.condition, area.cleanCount].filter(Boolean);
}

// Only the answers for these areas. A follow-up saves only the areas it checked.
export function valuesForAreas(values, areas) {
  const result = {};
  areas.forEach((area) => {
    areaFields(area).forEach((field) => {
      if (values[field] !== undefined) {
        result[field] = values[field];
      }
    });
  });
  return result;
}

// False if the inspection has no answer for the area at all
export function hasData(area, values) {
  return values[area.available ?? area.count] !== undefined;
}

// Only the answers that rarely change: whether each area is there (Yes/No), or how many there are.
// A new inspection starts with these from the last one, so the inspector doesn't have to recount.
export function presenceValues(values) {
  const result = {};
  AREAS.forEach((area) => {
    const id = area.available ?? area.count;
    if (values[id] !== undefined) {
      result[id] = values[id];
    }
  });
  return result;
}
