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

// All schools in the district, sorted by name: [{ id, name }]
export function useSchools() {
  const { data, loading, error } = useDataQuery(schoolsQuery);

  const schools = (data?.schools?.organisationUnits ?? []).map((unit) => ({
    id: unit.id,
    name: unit.displayName,
  }));

  return { schools, loading, error };
}
