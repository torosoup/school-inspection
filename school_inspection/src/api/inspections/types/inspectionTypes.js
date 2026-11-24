import { useContext, useEffect, useRef } from "react";
import { useDataMutation, useDataQuery } from "@dhis2/app-runtime";
import { DataContext } from "../../DataContext";
import defaultInspectionTypes from "./defaultInspectionTypes.json";

// All types are stored as one value, and a save replaces the whole value.
// If two people save at the same time, the last save removes the other person's change.
// If the instance is reset, only the types in defaultInspectionTypes.json are recreated.

const RESOURCE = "dataStore/school-inspection/inspection-types"; // our 'folder' in dataStore

// query to find inspectionTypes, searching our 'folder'
const inspectionTypesQuery = {
  inspectionTypes: { resource: RESOURCE },
};

// mutation to create inspectionTypes. Only adds to a select few existing inspections
const createInspectionTypesMutation = {
  resource: RESOURCE, //
  type: "create",
  data: defaultInspectionTypes,
};

const updateInspectionTypesMutation = {
  resource: RESOURCE,
  type: "update",
  data: ({ list }) => list,
};

// Gets inspection types from the dataStore, and recreates them from the defaults if they're missing
// Only DataProvider calls this; pages use useInspectionTypes().
export function useLoadInspectionTypes() {
  const { data, error, loading, refetch } = useDataQuery(inspectionTypesQuery);
  const [createInspectionTypes] = useDataMutation(
    createInspectionTypesMutation,
    {
      onError: (postError) =>
        console.error("Could not create inspection types:", postError),
    }
  );
  const [updateInspectionTypes, { loading: saving, error: saveError }] =
    useDataMutation(updateInspectionTypesMutation);

  // A ref (store data without triggering re-render)
  // Makes sure the list is only created once, even if the effect runs again
  const hasPostedList = useRef(false);
  const keyIsMissing = error?.details?.httpStatusCode === 404;

  // Create the list if it wasn't found and we haven't tried to post it yet
  useEffect(() => {
    if (keyIsMissing && !hasPostedList.current) {
      hasPostedList.current = true;
      createInspectionTypes();
    }
  }, [keyIsMissing, createInspectionTypes]);

  // !! Safety net for testing !!: uses the defaults if the list can't be read.
  // Later, the hook will return an error instead, so pages can show a message.
  const types = data?.inspectionTypes?.types ?? defaultInspectionTypes.types;

  // if no type, assume routine
  function getType(eventId) {
    return types[eventId] ?? "ROUTINE";
  }

  // Sets one inspection's type ("ROUTINE" or "FOLLOW_UP"), and keeps everyone else's
  async function setType(eventId, type) {
    const list = {
      version: defaultInspectionTypes.version,
      types: { ...types, [eventId]: type },
    };
    await updateInspectionTypes({ list });
    refetch();
  }

  // Removes one inspection's type, and keeps everyone else's
  async function removeType(eventId) {
    const remaining = { ...types };
    delete remaining[eventId];
    const list = { version: defaultInspectionTypes.version, types: remaining };
    await updateInspectionTypes({ list });
    refetch();
  }

  return { getType, setType, removeType, refetch, loading, saving, saveError };
}

// The type of every inspection, shared by all pages
export function useInspectionTypes() {
  return useContext(DataContext).inspectionTypes;
}
