import React, { useState } from "react";
import { SegmentedControl } from "@dhis2/ui";
import { InspectionList } from "./components/InspectionOverview/InspectionList";
import {
  COMPLETED_INSPECTIONS,
  UNFINISHED_INSPECTIONS,
  UPCOMING_INSPECTIONS,
} from "./dummyData";
import classes from "./InspectionOverview.module.css";
import listClasses from "./components/InspectionOverview/InspectionList.module.css";

const TABS = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Unfinished", value: "unfinished" },
  { label: "Completed", value: "completed" },
];

export function InspectionOverview({ activePageHandler }) {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [upcomingRows, setUpcomingRows] = useState(UPCOMING_INSPECTIONS);
  const [unfinishedRows, setUnfinishedRows] = useState(UNFINISHED_INSPECTIONS);

  // Removes the rows with the given ids from the upcoming list
  function deleteUpcomingRows(ids) {
    setUpcomingRows(upcomingRows.filter((row) => !ids.includes(row.id)));
  }

  // Removes the rows with the given ids from the unfinished list
  function deleteUnfinishedRows(ids) {
    setUnfinishedRows(unfinishedRows.filter((row) => !ids.includes(row.id)));
  }

  return (
    <div>
      <h1 className={classes.title}>Inspections</h1>
      <p className={classes.subtitle}>Your Overview</p>

      <div className={classes.tabs}>
        <SegmentedControl
          ariaLabel="Inspection list"
          options={TABS}
          selected={activeTab}
          onChange={({ value }) => setActiveTab(value)}
        />
      </div>

      {/* Only the active tab's list is shown, so its filter, page and ticks reset when switching tabs */}
      {activeTab === "upcoming" && (
        <InspectionList
          rows={upcomingRows}
          actionLabel="Start"
          actionClassName={listClasses.startButton}
          selectable
          onDelete={deleteUpcomingRows}
          onAction={(row) => activePageHandler("InspectionForm", row)}
        />
      )}
      {activeTab === "unfinished" && (
        <InspectionList
          rows={unfinishedRows}
          actionLabel="Continue"
          actionClassName={listClasses.continueButton}
          selectable
          onDelete={deleteUnfinishedRows}
        />
      )}
      {activeTab === "completed" && (
        <InspectionList rows={COMPLETED_INSPECTIONS} actionLabel="View" />
      )}
    </div>
  );
}
