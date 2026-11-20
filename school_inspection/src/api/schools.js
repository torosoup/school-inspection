import { useDataQuery } from "@dhis2/app-runtime";
import { DISTRICT, PROGRAM_ID, SCHOOL_LEVEL } from "./constants";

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

// All schools in the district, sorted by name: [{ id, name, location, inProgram }]
/** @returns {{ schools: School[], loading: boolean, error: any }} */
export function useSchools() {
  const { data, loading, error } = useDataQuery(schoolsQuery);

  const schools = (data?.schools?.organisationUnits ?? []).map((unit) => ({
    id: unit.id,
    name: unit.displayName,
    location: unit.parent?.displayName ?? "",
    inProgram: (unit.programs ?? []).some((program) => program.id === PROGRAM_ID),
  }));

  return { schools, loading, error };
}
