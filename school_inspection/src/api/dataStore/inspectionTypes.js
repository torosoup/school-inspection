import { useEffect, useRef } from "react";
import { useDataMutation, useDataQuery } from "@dhis2/app-runtime";
import defaultInspectionTypes from "./defaultInspectionTypes.json";

// All types share one key, so two people saving at once can overwrite each other.
// After an instance reset, only the defaults come back. Types saved from the app are lost.
const RESOURCE = "dataStore/school-inspection/inspection-types";

// The wording isn't decided, so the stored value is a code and pages show this label
export const INSPECTION_TYPE_LABELS = {
  ROUTINE: "Routine",
  FOLLOW_UP: "Follow-up",
};

const inspectionTypesQuery = {
  inspectionTypes: { resource: RESOURCE },
};

const createInspectionTypesMutation = {
  resource: RESOURCE,
  type: "create",
  data: defaultInspectionTypes,
};

// Gets inspection types from the dataStore, and recreates them from the defaults if they're missing
export function useInspectionTypes() {
  const { data, error, loading } = useDataQuery(inspectionTypesQuery);
  const [createInspectionTypes] = useDataMutation(
    createInspectionTypesMutation,
    {
      onError: (postError) =>
        console.error("Could not create inspection types:", postError),
    }
  );
  // A ref, because React StrictMode runs effects twice in development
  const hasPosted = useRef(false);
  const keyIsMissing = error?.details?.httpStatusCode === 404;

  useEffect(() => {
    if (keyIsMissing && !hasPosted.current) {
      hasPosted.current = true;
      createInspectionTypes();
    }
  }, [keyIsMissing, createInspectionTypes]);

  const types = data?.inspectionTypes?.types ?? defaultInspectionTypes.types;

  // Gives the type code for an inspection. Inspections not listed count as routine
  function getType(eventId) {
    return types[eventId] ?? "ROUTINE";
  }

  return { getType, loading };
}
