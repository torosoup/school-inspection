import { useContext } from "react";
import { useDataQuery } from "@dhis2/app-runtime";
import { DISTRICT, PROGRAM_ID, SCHOOL_LEVEL } from "./constants";
import { DataContext } from "./DataContext";
import defaultSchoolCoordinates from "./defaultSchoolCoordinates.json";

// Middle of Banjul, the start of the grid for schools with no coordinates at all
const BANJUL_CENTER = [-16.58, 13.454];

const schoolsQuery = {
  schools: {
    resource: "organisationUnits",
    params: {
      fields: "id,displayName,parent[displayName],programs[id],geometry",
      filter: [`level:eq:${SCHOOL_LEVEL}`, `parent.id:eq:${DISTRICT.id}`],
      order: "displayName:asc",
      paging: false,
    },
  },
};

/**
 * @typedef {Object} School
 * @property {string} id
 * @property {string} name
 * @property {string} location  name of the parent org unit (the district)
 * @property {boolean} inProgram  true if the school has the School Inspection program, so inspections can be planned there
 * @property {number[]} coordinates  [longitude, latitude] for the map, real or fake (see coordinatesFor)
 */

// Where to put the school on the map:
// 1. its real point in DHIS2, 2. its fake point in defaultSchoolCoordinates.json,
// 3. a point in a small grid on Banjul, picked by its place in the list, so pins don't stack
function coordinatesFor(unit, index) {
  if (unit.geometry?.type === "Point") {
    return unit.geometry.coordinates;
  }
  const fake = defaultSchoolCoordinates.schools[unit.id];
  if (fake) {
    return fake.coordinates;
  }
  const column = index % 5;
  const row = Math.floor(index / 5);
  return [BANJUL_CENTER[0] + column * 0.002, BANJUL_CENTER[1] + row * 0.002];
}

// Loads the schools. Only DataProvider calls this; pages use useSchools().
export function useLoadSchools() {
  const { data, loading, error } = useDataQuery(schoolsQuery);

  const schools = (data?.schools?.organisationUnits ?? []).map((unit, index) => ({
    id: unit.id,
    name: unit.displayName,
    location: unit.parent?.displayName ?? "",
    inProgram: (unit.programs ?? []).some((program) => program.id === PROGRAM_ID),
    coordinates: coordinatesFor(unit, index),
  }));

  return { schools, loading, error };
}

// All schools in the district, sorted by name: [{ id, name, location, inProgram, coordinates }]
/** @returns {{ schools: School[], loading: boolean, error: any }} */
export function useSchools() {
  return useContext(DataContext).schools;
}
