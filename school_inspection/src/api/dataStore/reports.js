import { useEffect, useRef } from "react";
import { useDataMutation, useDataQuery } from "@dhis2/app-runtime";

// Whether the report for an inspection is sent to the head teacher, and whether they approved it.
// DHIS2 has no place for this, so all reports are stored as one value, the same way as the goals:
//
// {
//   version: 1,
//   reports: {
//     "<inspection id>": { status: "APPROVED", sentAt: "2026-11-23", approvedAt: "2026-11-24" }
//   }
// }
//
// An inspection without a saved report is not sent yet.
// A save replaces the whole value. If two people save at the same time,
// the last save removes the other person's change.

export const REPORT_STATUS = {
  NOT_SENT: "NOT_SENT",
  WAITING: "WAITING",
  APPROVED: "APPROVED",
};

export const REPORT_STATUS_LABELS = {
  NOT_SENT: "Not sent",
  WAITING: "Waiting for approval",
  APPROVED: "Approved",
};

const RESOURCE = "dataStore/school-inspection/reports";
const EMPTY_LIST = { version: 1, reports: {} };

const reportsQuery = {
  reports: { resource: RESOURCE },
};

const createReportsMutation = {
  resource: RESOURCE,
  type: "create",
  data: EMPTY_LIST,
};

const updateReportsMutation = {
  resource: RESOURCE,
  type: "update",
  data: ({ list }) => list,
};

// Reads all reports, and creates an empty list if it's missing
export function useReports() {
  const { data, error, loading, refetch } = useDataQuery(reportsQuery);
  const [createReports] = useDataMutation(createReportsMutation);
  const [updateReports, { loading: saving, error: saveError }] =
    useDataMutation(updateReportsMutation);

  // Makes sure the empty list is only created once
  const hasCreatedList = useRef(false);
  const keyIsMissing = error?.details?.httpStatusCode === 404;

  useEffect(() => {
    if (keyIsMissing && !hasCreatedList.current) {
      hasCreatedList.current = true;
      createReports().then(() => refetch());
    }
  }, [keyIsMissing, createReports, refetch]);

  const allReports = data?.reports?.reports ?? {};

  // The report for one inspection. Not sent if nothing is saved.
  function getReport(inspectionId) {
    return allReports[inspectionId] ?? { status: REPORT_STATUS.NOT_SENT };
  }

  // Replaces the report for one inspection, and keeps everyone else's
  async function saveReport(inspectionId, report) {
    const list = { ...EMPTY_LIST, reports: { ...allReports, [inspectionId]: report } };
    await updateReports({ list });
    refetch();
  }

  return {
    getReport,
    saveReport,
    loading,
    saving,
    // A missing list isn't an error: it's being created
    error: keyIsMissing ? null : error,
    saveError,
  };
}
