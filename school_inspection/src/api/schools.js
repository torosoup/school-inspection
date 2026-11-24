import { useContext } from "react";
import { useDataQuery } from "@dhis2/app-runtime";
import { DISTRICT, PROGRAM_ID, SCHOOL_LEVEL } from "./constants";
import { DataContext } from "./DataContext";

const schoolsQuery = {
  schools: {
    resource: "organisationUnits",
    params: {
      fields: "id,displayName,parent[displayName],programs[id]",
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
 */

// Loads the schools. Only DataProvider calls this; pages use useSchools().
export function useLoadSchools() {
  const { data, loading, error } = useDataQuery(schoolsQuery);

  const schools = (data?.schools?.organisationUnits ?? []).map((unit) => ({
    id: unit.id,
    name: unit.displayName,
    location: unit.parent?.displayName ?? "",
    inProgram: (unit.programs ?? []).some((program) => program.id === PROGRAM_ID),
  }));

  return { schools, loading, error };
}

// All schools in the district, sorted by name: [{ id, name, location, inProgram }]
/** @returns {{ schools: School[], loading: boolean, error: any }} */
export function useSchools() {
  return useContext(DataContext).schools;
}
