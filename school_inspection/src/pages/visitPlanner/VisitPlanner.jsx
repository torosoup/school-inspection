import React, { useState } from "react";
import classes from "./VisitPlanner.module.css";
import { SchoolsPanel } from "./components/SchoolsPanel";
import { InspectionsPanel } from "./components/InspectionsPanel";
import { DISTRICT, INSPECTION_STATUS } from "../../api/constants";
import { useSchools } from "../../api/schools";
import { useInspections } from "../../api/inspections/inspections";
import { useGoals } from "../../api/inspections/goals";
import { inspectionsForSchool, latestCompleted } from "../../api/inspections/helpers";
import {
  followUpDeadline,
  followUpDeadlinePassed,
  hasGoalsToCheck,
} from "../../inspectionRules/followUp";
import { daysFromToday, formatTime, niceDate, today, useNow } from "../../utils/dates";

function oldestWithStatus(inspections, statuses) {
  return inspections
    .filter((i) => statuses.includes(i.status))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}

// The school's group in the list and its Reason label. See README.md for the groups.
function needFor(school, forSchool, latest, goals) {
  const planned = oldestWithStatus(forSchool, [
    INSPECTION_STATUS.SCHEDULE,
    INSPECTION_STATUS.OVERDUE,
  ]);
  const unfinished = oldestWithStatus(forSchool, [INSPECTION_STATUS.ACTIVE]);

  if (!school.inProgram) {
    const reason = "No inspection program";
    return { group: 6, sortKey: school.name, reason, reasonText: reason };
  }
  if (planned && daysFromToday(planned.date) < 0) {
    const reasonText = `Overdue (planned ${niceDate(planned.date)})`;
    return { group: 0, sortKey: planned.date, reason: "Overdue", reasonText };
  }
  if (planned && !unfinished) {
    const reasonText = `Visit planned (${niceDate(planned.date)})`;
    return { group: 5, sortKey: planned.date, reason: "Visit planned", reasonText };
  }
  if (!latest) {
    const reason = unfinished ? "Unfinished" : "Never inspected";
    return { group: 1, sortKey: school.name, reason, reasonText: reason };
  }
  if (unfinished) {
    return { group: 2, sortKey: unfinished.date, reason: "Unfinished", reasonText: "Unfinished" };
  }
  if (hasGoalsToCheck(latest, goals) && !followUpDeadlinePassed(latest)) {
    const deadline = followUpDeadline(latest);
    const reasonText = `Follow-up due (by ${niceDate(deadline)})`;
    return { group: 3, sortKey: deadline, reason: "Follow-up due", reasonText };
  }
  if (hasGoalsToCheck(latest, goals)) {
    const reason = "Follow-up missed";
    return { group: 4, sortKey: latest.date, reason, reasonText: reason };
  }
  return { group: 4, sortKey: latest.date, reason: "", reasonText: "" };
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
    return {
      ...school,
      lastInspection: latest?.date ?? "",
      ...needFor(school, forSchool, latest, latestGoals),
    };
  });

  schoolRows.sort((a, b) => a.group - b.group || a.sortKey.localeCompare(b.sortKey));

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
