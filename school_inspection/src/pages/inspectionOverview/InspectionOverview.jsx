import React, { useState } from "react";
import { NoticeBox, SegmentedControl } from "@dhis2/ui";
import { UpcomingTab } from "./components/UpcomingTab";
import { UnfinishedTab } from "./components/UnfinishedTab";
import { CompletedTab } from "./components/CompletedTab";
import classes from "./InspectionOverview.module.css";
import { useClearAnswers, useDeleteInspections } from "../../api/inspections/changeInspections";
import { useInspections } from "../../api/inspections/inspections";
import { useSchools } from "../../api/schools";
import { useComments } from "../../api/inspections/comments";
import { useGoals } from "../../api/inspections/goals";
import { useReportReceipts } from "../../api/inspections/reportReceipts";
import { INSPECTION_STATUS, INSPECTION_TYPE_LABELS } from "../../api/constants";
import { StartModal } from "./components/StartModal";
import { InspectionReport } from "../../components/InspectionReport";

// openReportFor is the id of an inspection that was just finished. Its report opens straight away,
// over the Completed tab, so closing it shows the new row.
export function InspectionOverview({ activePageHandler, openReportFor }) {
  const {
    inspections,
    loading: inspectionsLoading,
    error: inspectionsError,
    refetch: refetchInspections,
  } = useInspections();
  const { schools, loading: schoolsLoading, error: schoolsError } = useSchools();
  const {
    getComments,
    removeComments,
    loading: commentsLoading,
    error: commentsError,
    saveError: commentsSaveError,
  } = useComments();
  const {
    getGoals,
    removeGoals,
    loading: goalsLoading,
    error: goalsError,
    saveError: goalsSaveError,
  } = useGoals();
  const { getReceipt, loading: receiptsLoading, error: receiptsError } = useReportReceipts();
  const { deleteInspections, deleteError } = useDeleteInspections();
  const { clearAnswers, clearError } = useClearAnswers();
  const [activeTab, setActiveTab] = useState(openReportFor ? "completed" : "upcoming");
  // The upcoming row whose Start was clicked, waiting for the inspector to confirm, or null
  const [startingRow, setStartingRow] = useState(null);
  // The id of the inspection whose head teacher report is open, or null
  const [reportId, setReportId] = useState(openReportFor ?? null);

  // Deletes on DHIS2, removes the comments and goals, then loads the list again.
  // If a step fails, the promise never finishes and its error is shown instead.
  async function handleDelete(ids) {
    await deleteInspections(ids);
    await removeComments(ids);
    await removeGoals(ids);
    await refetchInspections();
  }

  // Removes the inspections' answers, comments and goals, then loads the list again.
  // They stay under Unfinished, because DHIS2 can't make a started event planned again.
  // If a step fails, the promise never finishes and its error is shown instead.
  async function handleClearAnswers(ids) {
    const cleared = inspections.filter((inspection) => ids.includes(inspection.id));
    await clearAnswers(cleared);
    await removeComments(ids);
    await removeGoals(ids);
    refetchInspections();
  }

  const clearFailed = clearError || commentsSaveError || goalsSaveError;

  // Comments and goals must be loaded before Clear answers, or removing them would save an empty list
  const error = schoolsError || inspectionsError || commentsError || goalsError || receiptsError;
  const loading =
    schoolsLoading || inspectionsLoading || commentsLoading || goalsLoading || receiptsLoading;

  if (error) {
    return <p>Could not load data: {error.message}</p>;
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  const rows = inspections.map((inspection) => ({
    id: inspection.id,
    school: schools.find((school) => school.id === inspection.schoolId)?.name,
    type: INSPECTION_TYPE_LABELS[inspection.type],
    date: inspection.date,
    inspection: inspection,
  }));

  // Split the rows into the three tabs by status
  const upcomingRows = rows
    .filter(
      (row) =>
        row.inspection.status === INSPECTION_STATUS.SCHEDULE ||
        row.inspection.status === INSPECTION_STATUS.OVERDUE,
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const unfinishedRows = rows
    .filter((row) => row.inspection.status === INSPECTION_STATUS.ACTIVE)
    .sort((a, b) => b.date.localeCompare(a.date));

  const completedRows = rows
    .filter((row) => row.inspection.status === INSPECTION_STATUS.COMPLETED)
    .sort((a, b) => b.date.localeCompare(a.date));

  const reportRow = completedRows.find((row) => row.id === reportId);

  // The counts show work still to do. Completed only grows, so it has no count.
  const tabs = [
    { label: `Upcoming (${upcomingRows.length})`, value: "upcoming" },
    { label: `Unfinished (${unfinishedRows.length})`, value: "unfinished" },
    { label: "Completed", value: "completed" },
  ];

  return (
    <div>
      <h1 className={classes.title}>Inspections</h1>
      <p className={classes.subtitle}>Your Overview</p>

      <div className={classes.tabs}>
        <SegmentedControl
          ariaLabel="Inspection list"
          options={tabs}
          selected={activeTab}
          onChange={({ value }) => setActiveTab(value)}
        />
      </div>

      {deleteError && (
        <NoticeBox error title="Could not delete">
          {deleteError.message}
        </NoticeBox>
      )}
      {clearFailed && (
        <NoticeBox error title="Could not clear the answers">
          {clearFailed.message}
        </NoticeBox>
      )}

      {/* Only the active tab's list is shown, so its filter, page and ticks reset when switching tabs */}
      {activeTab === "upcoming" && (
        <UpcomingTab
          rows={upcomingRows}
          inspections={inspections}
          onStart={(row) => setStartingRow(row)}
          onDelete={handleDelete}
        />
      )}
      {activeTab === "unfinished" && (
        <UnfinishedTab
          rows={unfinishedRows}
          onContinue={(row) => activePageHandler("InspectionForm", row.inspection)}
          onDelete={handleDelete}
          onClearAnswers={handleClearAnswers}
        />
      )}
      {activeTab === "completed" && (
        <CompletedTab
          rows={completedRows}
          inspections={inspections}
          getGoals={getGoals}
          getComments={getComments}
          getReceipt={getReceipt}
          deleteError={deleteError}
          onOpenReport={(row) => setReportId(row.id)}
          onDelete={handleDelete}
        />
      )}

      {reportRow && (
        <InspectionReport
          inspection={reportRow.inspection}
          schoolName={reportRow.school}
          onClose={() => setReportId(null)}
        />
      )}

      {/* Start always asks first, in case it was a misclick */}
      {startingRow && (
        <StartModal
          row={startingRow}
          onConfirm={() => activePageHandler("InspectionForm", startingRow.inspection)}
          onCancel={() => setStartingRow(null)}
        />
      )}
    </div>
  );
}
