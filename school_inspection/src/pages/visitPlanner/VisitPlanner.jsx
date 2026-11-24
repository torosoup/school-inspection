import React, { useState } from "react";
import classes from "./VisitPlanner.module.css";
import { SchoolsPanel } from "./components/SchoolsPanel";
import { InspectionsPanel } from "./components/InspectionsPanel";
import { DISTRICT } from "../../api/constants";
import { useSchools } from "../../api/schools";
import { useInspections } from "../../api/inspections/inspections";
import { useGoals } from "../../api/inspections/goals";
import { inspectionsForSchool, latestCompleted } from "../../api/inspections/helpers";
import { followUpDeadlinePassed, hasGoalsToCheck } from "../../inspectionRules/followUp";
import { formatTime, today, useNow } from "../../utils/dates";

// Why the school should be inspected, with the same follow-up rule as the rest of the app.
// latest = newest completed inspection, goals = the goals it set (or null),
// hasUnfinished = one was started but not completed
function reasonFor(latest, goals, hasUnfinished) {
  if (hasUnfinished) {
    return "Unfinished";
  }
  if (!latest) {
    return "No previous inspection";
  }
  // Within six months of the last inspection: a follow-up if it set goals to check,
  // otherwise the school is up to date
  if (!followUpDeadlinePassed(latest)) {
    return hasGoalsToCheck(latest, goals) ? "Follow-up due" : "Up to date";
  }
  return "Routine due";
}

export function VisitPlanner() {
  const now = useNow();
  const [selectedSchool, setSelectedSchool] = useState(null);
  const schools = useSchools();
  const inspections = useInspections();
  const goals = useGoals();

  const schoolRows = schools.schools.map((school) => {
    const forSchool = inspectionsForSchool(inspections.inspections, school.id);
    const latest = latestCompleted(forSchool, school.id);
    const latestGoals = latest ? goals.getGoals(latest.id) : null;
    const hasUnfinished = forSchool.some((i) => i.status === "ACTIVE");
    return {
      ...school,
      lastInspection: latest?.date ?? "",
      reason: reasonFor(latest, latestGoals, hasUnfinished),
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
          <strong>Date:</strong> {today()} | <strong>Time:</strong> {formatTime(now)}
        </span>
      </div>

      <div className={classes.columns}>
        <SchoolsPanel
          schools={schoolRows}
          loading={schools.loading || inspections.loading || goals.loading}
          error={schools.error || inspections.error || goals.error}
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
    </div>
  );
}

export default VisitPlanner;
