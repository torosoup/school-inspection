import { useContext, useEffect, useRef } from "react";
import { useDataMutation, useDataQuery } from "@dhis2/app-runtime";
import { DataContext } from "../DataContext";

// Goals agreed with the head teacher after an inspection.
// They have the same shape as an inspection's values, so the form can show both the same way.
// All goals are stored as one value, the same way as the inspection types:
//
// {
//   version: 1,
//   goals: {
//     "<inspection id>": { "<data element id>": 4, ... }
//   }
// }
//
// A save replaces the whole value. If two people save at the same time,
// the last save removes the other person's change.

const RESOURCE = "dataStore/school-inspection/goals";
const EMPTY_LIST = { version: 1, goals: {} };

const goalsQuery = {
  goals: { resource: RESOURCE },
};

const createGoalsMutation = {
  resource: RESOURCE,
  type: "create",
  data: EMPTY_LIST,
};

const updateGoalsMutation = {
  resource: RESOURCE,
  type: "update",
  data: ({ list }) => list,
};

// Reads all goals, and creates an empty list if it's missing
// Only DataProvider calls this; pages use useGoals().
export function useLoadGoals() {
  const { data, error, loading, refetch } = useDataQuery(goalsQuery);
  const [createGoals] = useDataMutation(createGoalsMutation);
  const [updateGoals, { loading: saving, error: saveError }] =
    useDataMutation(updateGoalsMutation);

  // Makes sure the empty list is only created once
  const hasCreatedList = useRef(false);
  const keyIsMissing = error?.details?.httpStatusCode === 404;

  useEffect(() => {
    if (keyIsMissing && !hasCreatedList.current) {
      hasCreatedList.current = true;
      createGoals().then(() => refetch());
    }
  }, [keyIsMissing, createGoals, refetch]);

  const allGoals = data?.goals?.goals ?? {};

  // The goals for one inspection, or null if none are saved
  function getGoals(inspectionId) {
    return allGoals[inspectionId] ?? null;
  }

  // Replaces the goals for one inspection, and keeps everyone else's
  async function saveGoals(inspectionId, goals) {
    const list = { ...EMPTY_LIST, goals: { ...allGoals, [inspectionId]: goals } };
    await updateGoals({ list });
    refetch();
  }

  // Removes the goals for several inspections in one save, and keeps everyone else's
  async function removeGoals(inspectionIds) {
    const goals = { ...allGoals };
    inspectionIds.forEach((id) => {
      delete goals[id];
    });
    await updateGoals({ list: { ...EMPTY_LIST, goals } });
    refetch();
  }

  return {
    getGoals,
    saveGoals,
    removeGoals,
    loading,
    saving,
    // A missing list isn't an error: it's being created
    error: keyIsMissing ? null : error,
    saveError,
  };
}

// The goals for every inspection, shared by all pages
export function useGoals() {
  return useContext(DataContext).goals;
}
