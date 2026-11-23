import React, { useState } from "react";
import { Button, colors, IconCheckmark24, IconCross24, IconWarningFilled16, NoticeBox, Tag } from "@dhis2/ui";
import { INSPECTION_STATUS } from "../../../api/constants";
import { goalAsksForChange } from "../../../analytics/standards";
import { AREAS } from "../InspectionForm/areas";
import { InspectionList } from "./InspectionList";
import { HistoryModal } from "./HistoryModal";
import { ScheduleInspectionModal } from "../../../scheduleInspection/ScheduleInspectionModal";
import { addMonths, daysFromToday, longDate, niceDate, timeAgo } from "../../dates";
import listClasses from "./InspectionList.module.css";
import classes from "./UpcomingTab.module.css";

// From the requirements: a follow-up is for a school inspected within the last six months
const FOLLOW_UP_MONTHS = 6;
// Only warn about a missing follow-up visit in the last month before that deadline
const WARN_DAYS = 30;

// Completed inspections, one row per school: its newest inspection, how long ago it was,
// and whether a follow-up visit is planned. View shows the answers, with all the school's
// inspections in a timeline on the left. Report opens the report for the head teacher.
// rows are all completed inspections, sorted newest first.
export function CompletedTab({
  rows,
  inspections,
  getGoals,
  getComments,
  getReceipt,
  onFollowUpPlanned,
  onOpenReport,
}) {
  // The row opened with View, or null
  const [viewingRow, setViewingRow] = useState(null);
  // The row a follow-up is being planned for, or null
  const [planningRow, setPlanningRow] = useState(null);

  // The list is newest first, so the first row of each school is its newest inspection
  const schoolRows = rows.filter(
    (row, index) => rows.findIndex((other) => other.inspection.schoolId === row.inspection.schoolId) === index
  );

  function schoolHistory(schoolId) {
    return rows.filter((row) => row.inspection.schoolId === schoolId);
  }

  // Goals that ask for a change are the reason for a follow-up. The Goals tab starts as a copy
  // of the answers, so goals that only keep things as they were don't count.
  function hasGoalsToReach(row) {
    const goals = getGoals(row.id);
    return goals !== null && AREAS.some((area) => goalAsksForChange(area, row.inspection.values, goals));
  }

  // A follow-up visit for the same school, planned or started after this inspection
  function hasFollowUpPlanned(row) {
    return inspections.some(
      (i) =>
        i.schoolId === row.inspection.schoolId &&
        i.type === "FOLLOW_UP" &&
        i.status !== INSPECTION_STATUS.COMPLETED &&
        i.date > row.date
    );
  }

  function deadline(row) {
    return addMonths(row.date, FOLLOW_UP_MONTHS);
  }

  // Days left to plan a needed follow-up, or null when none is needed.
  // Every row is a school's newest inspection, the only one that can still get a follow-up.
  function daysLeft(row) {
    if (!hasGoalsToReach(row) || hasFollowUpPlanned(row)) {
      return null;
    }
    return daysFromToday(deadline(row));
  }

  // Red only while the inspector can still act. Once the deadline has passed, it's only noted in grey.
  function needsFollowUpSoon(row) {
    const left = daysLeft(row);
    return left !== null && left >= 0 && left <= WARN_DAYS;
  }

  function missedFollowUp(row) {
    const left = daysLeft(row);
    return left !== null && left < 0;
  }

  // Needs a follow-up visit, and there is still time to plan one
  function canPlanFollowUp(row) {
    const left = daysLeft(row);
    return left !== null && left >= 0;
  }

  // View, Report, and Plan follow-up furthest right
  function renderActions(row) {
    return (
      <span className={listClasses.actions}>
        <Button onClick={() => setViewingRow(row)}>View</Button>
        <Button onClick={() => onOpenReport(row)}>Report</Button>
        {canPlanFollowUp(row) && (
          <Button primary onClick={() => setPlanningRow(row)}>
            Plan follow-up
          </Button>
        )}
      </span>
    );
  }

  const columns = [
    { key: "school", label: "Schools" },
    { key: "type", label: "Type" },
    {
      key: "date",
      label: "Last inspection",
      render: (row) =>
        needsFollowUpSoon(row) ? (
          <span className={listClasses.needsAction}>
            <IconWarningFilled16 color={colors.red700} />
            {row.date} ({timeAgo(row.date)})
          </span>
        ) : (
          <>
            {row.date}{" "}
            {timeAgo(row.date) && (
              <span className={listClasses.when}>
                ({timeAgo(row.date)}){missedFollowUp(row) && " · No follow-up"}
              </span>
            )}
          </>
        ),
    },
    {
      key: "followUp",
      label: "Follow-up planned",
      align: "center",
      cellAlign: "center",
      render: (row) => {
        if (hasFollowUpPlanned(row)) {
          return (
            <span className={listClasses.followUpIcon} role="img" aria-label="Yes">
              <IconCheckmark24 color={colors.grey900} />
            </span>
          );
        }
        if (hasGoalsToReach(row)) {
          return (
            <span className={listClasses.followUpIcon} role="img" aria-label="No">
              <IconCross24 color={colors.grey900} />
            </span>
          );
        }
        return (
          <span className={listClasses.followUpIcon} role="img" aria-label="Not needed">
            –
          </span>
        );
      },
    },
    {
      key: "received",
      label: "Received by head teacher",
      // Green with the name and date once received, grey until then
      render: (row) => {
        const receipt = getReceipt(row.id);
        if (!receipt) {
          return <Tag>Not yet</Tag>;
        }
        return (
          <Tag positive>
            ✓ {receipt.name} · {niceDate(receipt.date)}
          </Tag>
        );
      },
    },
  ];

  const soonRows = schoolRows.filter(needsFollowUpSoon);

  return (
    <div className={classes.tab}>
      {soonRows.length > 0 && (
        <NoticeBox
          warning
          title={
            soonRows.length === 1
              ? "1 school needs a follow-up visit soon"
              : `${soonRows.length} schools need a follow-up visit soon`
          }
        >
          {soonRows.map((row) => {
            const left = daysFromToday(deadline(row));
            return (
              <div key={row.id}>
                {row.school} was inspected on {longDate(row.date)}. The follow-up visit has to
                happen by {longDate(deadline(row))} (
                {left === 0 ? "today" : left === 1 ? "1 day left" : `${left} days left`}).
              </div>
            );
          })}
        </NoticeBox>
      )}
      <InspectionList rows={schoolRows} dataColumns={columns} renderActions={renderActions} />

      {viewingRow && (
        <HistoryModal
          schoolName={viewingRow.school}
          rows={schoolHistory(viewingRow.inspection.schoolId)}
          startRow={viewingRow}
          getComments={getComments}
          onClose={() => setViewingRow(null)}
        />
      )}

      {planningRow && (
        <ScheduleInspectionModal
          open
          followUp={{
            schoolId: planningRow.inspection.schoolId,
            lastInspected: planningRow.date,
            deadline: deadline(planningRow),
          }}
          onPlanned={onFollowUpPlanned}
          onClose={() => setPlanningRow(null)}
        />
      )}
    </div>
  );
}
