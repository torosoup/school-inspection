import React, { useState } from "react";
import classes from "./VisitPlanner.module.css";
import { SchoolsPanel } from "./SchoolsPanel";
import { InspectionsPanel } from "./InspectionsPanel";
//import { PlanInspection } from "./PlanInspection";
import { DISTRICT } from "../api/constants";
import { useSchools } from "../api/schools";
import { latestCompleted, useInspections } from "../api/inspections";
import { formatDate, formatTime, useNow } from "./utils";

// Why the school should be inspected, based on its newest completed inspection
function reasonFor(latest) {
  if (!latest) {
    return "No previous inspection";
  }

  // Inspected within the last 6 months -> follow-up is due
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  if (new Date(latest.date) > sixMonthsAgo) {
    return "Follow-up due";
  }
  return "Routine due";
}

export function VisitPlanner() {
  const now = useNow();
  const [selectedSchool, setSelectedSchool] = useState(null);
  const schools = useSchools();
  const inspections = useInspections();

  const schoolRows = schools.schools.map((school) => {
    const latest = latestCompleted(inspections.inspections, school.id);
    return {
      ...school,
      lastInspection: latest?.date ?? "",
      reason: reasonFor(latest),
    };
  });

  function toggleSchool(school) {
    setSelectedSchool((current) => (current?.id === school.id ? null : school));
  }

  return (
    <div className={classes.page}>
      <h1 className={classes.title}>School Visit Planner</h1>

      <div className={classes.meta}>
        <span>
          <strong>District:</strong> {DISTRICT.name}
        </span>
        <span>
          <strong>Date:</strong> {formatDate(now)} | <strong>Time:</strong>{" "}
          {formatTime(now)}
        </span>
      </div>

      <div className={classes.columns}>
        <SchoolsPanel
          schools={schoolRows}
          loading={schools.loading || inspections.loading}
          error={schools.error || inspections.error}
          selectedSchool={selectedSchool}
          onToggleSchool={toggleSchool}
        />
        <InspectionsPanel
          inspections={inspections.inspections}
          loading={inspections.loading}
          error={inspections.error}
          selectedSchool={selectedSchool}
        />
      </div>

      {/* <PlanInspection
        schools={schoolRows}
        selectedSchool={selectedSchool}
        onSelectSchool={setSelectedSchool}
      /> */}
    </div>
  );
}

export default VisitPlanner;
