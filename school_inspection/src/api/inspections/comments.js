import { useContext, useEffect, useRef } from "react";
import { useDataMutation, useDataQuery } from "@dhis2/app-runtime";
import { DataContext } from "../DataContext";

// The inspector's comments on each area of an inspection.
// DHIS2 has no place for them, so all comments are stored as one value, the same way as the goals:
//
// {
//   version: 1,
//   comments: {
//     "<inspection id>": { "<area id>": "Two toilets are broken" }
//   }
// }
//
// The area ids are the ids in inspection/components/InspectionForm/areas.js, like "toilets".
// A save replaces the whole value. If two people save at the same time,
// the last save removes the other person's change.

const RESOURCE = "dataStore/school-inspection/comments";
const EMPTY_LIST = { version: 1, comments: {} };

const commentsQuery = {
  comments: { resource: RESOURCE },
};

const createCommentsMutation = {
  resource: RESOURCE,
  type: "create",
  data: EMPTY_LIST,
};

const updateCommentsMutation = {
  resource: RESOURCE,
  type: "update",
  data: ({ list }) => list,
};

// Reads all comments, and creates an empty list if it's missing
// Only DataProvider calls this; pages use useComments().
export function useLoadComments() {
  const { data, error, loading, refetch } = useDataQuery(commentsQuery);
  const [createComments] = useDataMutation(createCommentsMutation);
  const [updateComments, { loading: saving, error: saveError }] =
    useDataMutation(updateCommentsMutation);

  // Makes sure the empty list is only created once
  const hasCreatedList = useRef(false);
  const keyIsMissing = error?.details?.httpStatusCode === 404;

  useEffect(() => {
    if (keyIsMissing && !hasCreatedList.current) {
      hasCreatedList.current = true;
      createComments().then(() => refetch());
    }
  }, [keyIsMissing, createComments, refetch]);

  const allComments = data?.comments?.comments ?? {};

  // The comments for one inspection, or {} if none are saved
  function getComments(inspectionId) {
    return allComments[inspectionId] ?? {};
  }

  // Replaces the comments for one inspection, and keeps everyone else's
  async function saveComments(inspectionId, comments) {
    const list = {
      ...EMPTY_LIST,
      comments: { ...allComments, [inspectionId]: comments },
    };
    await updateComments({ list });
    refetch();
  }

  // Removes the comments for several inspections in one save, and keeps everyone else's
  async function removeComments(inspectionIds) {
    const comments = { ...allComments };
    inspectionIds.forEach((id) => {
      delete comments[id];
    });
    await updateComments({ list: { ...EMPTY_LIST, comments } });
    refetch();
  }

  return {
    getComments,
    saveComments,
    removeComments,
    loading,
    saving,
    // A missing list isn't an error: it's being created
    error: keyIsMissing ? null : error,
    saveError,
  };
}

// The comments for every inspection, shared by all pages
export function useComments() {
  return useContext(DataContext).comments;
}
