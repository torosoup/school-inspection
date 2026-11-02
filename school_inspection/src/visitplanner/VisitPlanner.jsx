import React, { useState } from "react";
import classes from "./VisitPlanner.module.css";
import { SchoolsPanel } from "./SchoolsPanel";
import { InspectionsPanel } from "./InspectionsPanel";
import { PlanInspection } from "./PlanInspection";
import { DISTRICT } from "./mockData";
import { formatDate, formatTime, useNow } from "./utils";

// Hovedsiden: eier valgt skole og setter sammen de tre delene
export function VisitPlanner() {
  const now = useNow();
  const [selectedSchool, setSelectedSchool] = useState(null);

  // Samme skole to ganger → fjern valget
  function toggleSchool(school) {
    setSelectedSchool((current) => (current?.id === school.id ? null : school));
  }

  return (
    <div className={classes.page}>
      <h1 className={classes.title}>School Visit Planner</h1>

      <div className={classes.meta}>
        <span>
          <strong>District:</strong> {DISTRICT}
        </span>
        <span>
          <strong>Date:</strong> {formatDate(now)} | <strong>Time:</strong>{" "}
          {formatTime(now)}
        </span>
      </div>

      <div className={classes.columns}>
        <SchoolsPanel
          selectedSchool={selectedSchool}
          onToggleSchool={toggleSchool}
        />
        <InspectionsPanel selectedSchool={selectedSchool} />
      </div>

      <PlanInspection
        selectedSchool={selectedSchool}
        onSelectSchool={setSelectedSchool}
      />
    </div>
  );
}

export default VisitPlanner;
