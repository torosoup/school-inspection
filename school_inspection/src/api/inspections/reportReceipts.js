import { useContext, useEffect, useRef } from "react";
import { useDataMutation, useDataQuery } from "@dhis2/app-runtime";
import { DataContext } from "../DataContext";

// Who received the report for an inspection, and when. The inspector records it on the tablet
// after going through the report with the head teacher, since head teachers don't use the app.
// DHIS2 has no place for this, so all receipts are stored as one value, the same way as the goals:
//
// {
//   version: 1,
//   receipts: {
//     "<inspection id>": { name: "Fatou Jallow", date: "2026-11-23" }
//   }
// }
//
// A save replaces the whole value. If two people save at the same time,
// the last save removes the other person's change.

const RESOURCE = "dataStore/school-inspection/report-receipts";
const EMPTY_LIST = { version: 1, receipts: {} };

const receiptsQuery = {
  receipts: { resource: RESOURCE },
};

const createReceiptsMutation = {
  resource: RESOURCE,
  type: "create",
  data: EMPTY_LIST,
};

const updateReceiptsMutation = {
  resource: RESOURCE,
  type: "update",
  data: ({ list }) => list,
};

// Reads all receipts, and creates an empty list if it's missing
// Only DataProvider calls this; pages use useReportReceipts().
export function useLoadReportReceipts() {
  const { data, error, loading, refetch } = useDataQuery(receiptsQuery);
  const [createReceipts] = useDataMutation(createReceiptsMutation);
  const [updateReceipts, { loading: saving, error: saveError }] =
    useDataMutation(updateReceiptsMutation);

  // Makes sure the empty list is only created once
  const hasCreatedList = useRef(false);
  const keyIsMissing = error?.details?.httpStatusCode === 404;

  useEffect(() => {
    if (keyIsMissing && !hasCreatedList.current) {
      hasCreatedList.current = true;
      createReceipts().then(() => refetch());
    }
  }, [keyIsMissing, createReceipts, refetch]);

  const allReceipts = data?.receipts?.receipts ?? {};

  // The receipt for one inspection, or null if the head teacher hasn't received the report yet
  function getReceipt(inspectionId) {
    return allReceipts[inspectionId] ?? null;
  }

  // Saves the receipt for one inspection, and keeps everyone else's
  async function saveReceipt(inspectionId, receipt) {
    const list = { ...EMPTY_LIST, receipts: { ...allReceipts, [inspectionId]: receipt } };
    await updateReceipts({ list });
    refetch();
  }

  return {
    getReceipt,
    saveReceipt,
    loading,
    saving,
    // A missing list isn't an error: it's being created
    error: keyIsMissing ? null : error,
    saveError,
  };
}

// The report receipts for every inspection, shared by all pages
export function useReportReceipts() {
  return useContext(DataContext).reportReceipts;
}
