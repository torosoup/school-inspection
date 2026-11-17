import { useDataQuery } from "@dhis2/app-runtime";
import { DISTRICT, SCHOOL_LEVEL } from "./constants";

const schoolsQuery = {
  schools: {
    resource: "organisationUnits",
    params: {
      fields: "id,displayName",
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
 */

// All schools in the district, sorted by name: [{ id, name }]
/** @returns {{ schools: School[], loading: boolean, error: any }} */
export function useSchools() {
  const { data, loading, error } = useDataQuery(schoolsQuery);

  const schools = (data?.schools?.organisationUnits ?? []).map((unit) => ({
    id: unit.id,
    name: unit.displayName,
  }));

  return { schools, loading, error };
}
