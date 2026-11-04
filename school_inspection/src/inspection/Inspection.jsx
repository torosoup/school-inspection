import React, { useState } from "react";
import { SegmentedControl } from "@dhis2/ui";
import { InspectionListContent } from "./components/InspectionList/InspectionListContent";
import {
  COMPLETED_INSPECTIONS,
  UNFINISHED_INSPECTIONS,
  UPCOMING_INSPECTIONS,
} from "./dummyData";
import classes from "./Inspection.module.css";
import listClasses from "./components/InspectionList/InspectionListContent.module.css";

const TABS = [
  { label: "Upcoming", value: "Upcoming" },
  { label: "Unfinished", value: "Unfinished" },
  { label: "Completed", value: "Completed" },
];

export function Inspection() {
  const [activeTab, setActiveTab] = useState("Upcoming");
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
      {activeTab === "Upcoming" && (
        <InspectionListContent
          rows={upcomingRows}
          actionLabel="Start"
          actionClassName={listClasses.startButton}
          selectable
          onDelete={deleteUpcomingRows}
        />
      )}
      {activeTab === "Unfinished" && (
        <InspectionListContent
          rows={unfinishedRows}
          actionLabel="Continue"
          actionClassName={listClasses.continueButton}
          selectable
          onDelete={deleteUnfinishedRows}
        />
      )}
      {activeTab === "Completed" && (
        <InspectionListContent rows={COMPLETED_INSPECTIONS} actionLabel="View" />
      )}
    </div>
  );
}
