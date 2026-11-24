import React from "react";
import { colors, IconWarningFilled16, NoticeBox } from "@dhis2/ui";
import { InspectionList } from "./InspectionList";
import { AREAS, hasData } from "../../../inspectionRules/areas";
import { daysFromToday, niceDate, timeAgo } from "../../../utils/dates";
import listClasses from "./InspectionList.module.css";
import classes from "./UpcomingTab.module.css";

// A draft is old when it was started more than this many days ago
const OLD_DRAFT_DAYS = 7;

function isOld(row) {
  return -daysFromToday(row.date) > OLD_DRAFT_DAYS;
}

// "7 of 9 areas". Uses the same areas as the form, so the count always matches it.
function progressText(row) {
  const answered = AREAS.filter((area) => hasData(area, row.inspection.values)).length;
  return `${answered} of ${AREAS.length} areas`;
}

const COLUMNS = [
  { key: "school", label: "Schools" },
  { key: "type", label: "Type" },
  {
    key: "planned",
    label: "Planned for",
    // A visit that was started without being planned first has no planned date
    render: (row) => row.inspection.scheduledAt?.slice(0, 10) ?? "—",
  },
  {
    key: "date",
    label: "Started",
    render: (row) =>
      isOld(row) ? (
        <span className={listClasses.needsAction}>
          <IconWarningFilled16 color={colors.red700} />
          {row.date} ({timeAgo(row.date)})
        </span>
      ) : (
        <>
          {row.date}{" "}
          {timeAgo(row.date) && <span className={listClasses.when}>({timeAgo(row.date)})</span>}
        </>
      ),
  },
  { key: "progress", label: "Progress", render: progressText },
];

// Started inspections: how far each one got, and a warning for drafts that were forgotten
export function UnfinishedTab({ rows, onContinue, onDelete, onClearAnswers }) {
  // rows are sorted newest first, so the oldest draft is the last old one
  const oldRows = rows.filter(isOld);
  const oldest = oldRows[oldRows.length - 1];

  return (
    <div className={classes.tab}>
      {oldest && (
        <NoticeBox
          warning
          title={
            oldRows.length === 1
              ? "1 inspection has not been finished for more than a week"
              : `${oldRows.length} inspections have not been finished for more than a week`
          }
        >
          The oldest was started on {niceDate(oldest.date)} {oldest.date.slice(0, 4)},{" "}
          {timeAgo(oldest.date)}.
        </NoticeBox>
      )}
      <InspectionList
        rows={rows}
        dataColumns={COLUMNS}
        actionLabel="Continue"
        actionProps={{ primary: true }}
        selectable
        onDelete={onDelete}
        onClearAnswers={onClearAnswers}
        onAction={onContinue}
      />
    </div>
  );
}
