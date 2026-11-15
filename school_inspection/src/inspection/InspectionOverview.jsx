import React, { useState } from "react";
import { SegmentedControl } from "@dhis2/ui";
import { InspectionContent } from "./components/InspectionOverview/InspectionContent";
import {
  COMPLETED_INSPECTIONS,
  UNFINISHED_INSPECTIONS,
  UPCOMING_INSPECTIONS,
} from "./dummyData";
import classes from "./InspectionOverview.module.css";
import listClasses from "./components/InspectionOverview/InspectionContent.module.css";

const TABS = [
  { label: "Upcoming", value: "Upcoming" },
  { label: "Unfinished", value: "Unfinished" },
  { label: "Completed", value: "Completed" },
];

export function InspectionOverview({ activePageHandler }) {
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
        <InspectionContent
          rows={upcomingRows}
          actionLabel="Start"
          actionClassName={listClasses.startButton}
          selectable
          onDelete={deleteUpcomingRows}
          onAction={(row) => activePageHandler("InspectionForm", row)}
        />
      )}
      {activeTab === "Unfinished" && (
        <InspectionContent
          rows={unfinishedRows}
          actionLabel="Continue"
          actionClassName={listClasses.continueButton}
          selectable
          onDelete={deleteUnfinishedRows}
        />
      )}
      {activeTab === "Completed" && (
        <InspectionContent rows={COMPLETED_INSPECTIONS} actionLabel="View" />
      )}
    </div>
  );
}
