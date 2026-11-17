import React, { useState } from "react";
import { Button, colors, IconCheckmark24, IconCross24, IconWarningFilled16, NoticeBox } from "@dhis2/ui";
import { INSPECTION_STATUS } from "../../../api/constants";
import { latestCompleted } from "../../../api/inspections";
import { InspectionReportModal } from "../../../visitplanner/InspectionReportModal";
import { HistoryModal } from "./HistoryModal";
import { InspectionList } from "./InspectionList";
import { addMonths, daysFromToday, niceDate, timeAgo } from "../../dates";
import listClasses from "./InspectionList.module.css";
import classes from "./UpcomingTab.module.css";

// From the requirements: a follow-up is for a school inspected within the last six months
const FOLLOW_UP_MONTHS = 6;
// Only warn about a missing follow-up visit in the last month before that deadline
const WARN_DAYS = 30;

// "Tue 15 Sep 2026"
function longDate(date) {
  return `${niceDate(date)} ${date.slice(0, 4)}`;
}

// Completed inspections, one row per school: its newest inspection, how long ago it was,
// and whether a follow-up visit is planned. Older inspections open in the History popup.
// rows are all completed inspections, sorted newest first.
export function CompletedTab({ rows, inspections, getGoals, onView }) {
  // The school whose History popup is open, and the inspection opened from it with View
  const [historySchoolId, setHistorySchoolId] = useState(null);
  const [historyViewRow, setHistoryViewRow] = useState(null);

  // The list is newest first, so the first row of each school is its newest inspection
  const schoolRows = rows.filter(
    (row, index) => rows.findIndex((other) => other.inspection.schoolId === row.inspection.schoolId) === index
  );

  function schoolHistory(schoolId) {
    return rows.filter((row) => row.inspection.schoolId === schoolId);
  }

  // Only a school's newest completed inspection can still get a follow-up
  function isNewest(row) {
    return latestCompleted(inspections, row.inspection.schoolId)?.id === row.id;
  }

  // Goals are the reason for a follow-up. Without them, none is needed.
  function hasGoals(row) {
    return getGoals(row.id) !== null;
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

  // Days left to plan a needed follow-up, or null when none is needed
  function daysLeft(row) {
    if (!isNewest(row) || !hasGoals(row) || hasFollowUpPlanned(row)) {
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

  // History (if the school has older inspections), View, and Plan follow-up furthest right
  function renderActions(row) {
    const olderCount = schoolHistory(row.inspection.schoolId).length - 1;
    return (
      <span className={listClasses.actions}>
        {olderCount > 0 && (
          <Button onClick={() => setHistorySchoolId(row.inspection.schoolId)}>
            History ({olderCount})
          </Button>
        )}
        <Button onClick={() => onView(row)}>View</Button>
        {canPlanFollowUp(row) && (
          // TODO: open the visit planner, ready to plan a follow-up visit for this school
          <Button primary onClick={() => {}}>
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
        if (!isNewest(row)) {
          return null;
        }
        if (hasFollowUpPlanned(row)) {
          return (
            <span className={listClasses.followUpIcon} role="img" aria-label="Yes">
              <IconCheckmark24 color={colors.grey900} />
            </span>
          );
        }
        if (hasGoals(row)) {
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
  ];

  const soonRows = schoolRows.filter(needsFollowUpSoon);
  const historySchool = historySchoolId && schoolRows.find((row) => row.inspection.schoolId === historySchoolId);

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

      {/* The history popup is hidden while one of its inspections is open, and comes back after Done */}
      {historySchool && !historyViewRow && (
        <HistoryModal
          schoolName={historySchool.school}
          rows={schoolHistory(historySchoolId)}
          onView={(row) => setHistoryViewRow(row)}
          onClose={() => setHistorySchoolId(null)}
        />
      )}
      {historyViewRow && (
        <InspectionReportModal
          inspection={historyViewRow.inspection}
          schoolName={historyViewRow.school}
          onClose={() => setHistoryViewRow(null)}
        />
      )}
    </div>
  );
}
