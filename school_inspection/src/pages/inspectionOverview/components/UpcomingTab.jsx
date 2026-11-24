import React from "react";
import { InspectionList } from "./InspectionList";
import { OverdueNotice } from "./OverdueNotice";
import { TodayVisits } from "./TodayVisits";
import { daysFromToday } from "../../../utils/dates";
import listClasses from "./InspectionList.module.css";
import classes from "./UpcomingTab.module.css";

// Upcoming, today first: overdue visits, then today's, then the rest.
// rows are the planned visits, sorted by date (soonest first).
export function UpcomingTab({ rows, inspections, onStart, onDelete }) {
  // "Today" depends on the date, not on DHIS2's status: a visit planned for today is still SCHEDULE
  const overdueRows = rows.filter((row) => daysFromToday(row.date) < 0);
  const todayRows = rows
    .filter((row) => daysFromToday(row.date) === 0)
    .sort((a, b) => a.inspection.time.localeCompare(b.inspection.time));
  const laterRows = rows.filter((row) => daysFromToday(row.date) > 0);

  return (
    <div className={classes.tab}>
      <OverdueNotice rows={overdueRows} onStart={onStart} onDelete={onDelete} />

      <TodayVisits
        rows={todayRows}
        nextRow={laterRows[0]}
        inspections={inspections}
        onStart={onStart}
      />

      <div className={classes.sectionHead}>
        <h2 className={classes.sectionTitle}>Coming up</h2>
      </div>
      <InspectionList
        rows={laterRows}
        actionLabel="Start"
        actionClassName={listClasses.startButton}
        showWhen
        selectable
        onDelete={onDelete}
        onAction={onStart}
        emptyMessage="Nothing else planned."
      />
    </div>
  );
}
