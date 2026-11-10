import React, { useEffect, useMemo, useState } from "react";
import { useDataQuery } from "@dhis2/app-runtime";
import classes from "./VisitPlanner.module.css";
import { SchoolsPanel } from "./SchoolsPanel";
import { InspectionsPanel } from "./InspectionsPanel";
//import { PlanInspection } from "./PlanInspection";
import {
  DEFAULT_DISTRICT,
  districtsQuery,
  eventList,
  inspectionsQuery,
  schoolsQuery,
} from "./api";
import { formatDate, formatTime, useNow } from "./utils";

export function VisitPlanner() {
  const now = useNow();
  const [selectedSchool, setSelectedSchool] = useState(null);
  const districts = useDataQuery(districtsQuery);
  const districtUnits = districts.data?.districts?.organisationUnits ?? [];
  const district = districtUnits.find(
    (item) => item.displayName === DEFAULT_DISTRICT
  );
  const schools = useDataQuery(schoolsQuery, {
    variables: { districtName: DEFAULT_DISTRICT },
  });
  // useDataQuery only reads `variables` on first render, so the query has to
  // be started with refetch once the district id is known.
  const inspections = useDataQuery(inspectionsQuery, { lazy: true });
  const { refetch: fetchInspections } = inspections;
  const districtId = district?.id;

  useEffect(() => {
    if (districtId) {
      fetchInspections({ orgUnit: districtId });
    }
  }, [districtId, fetchInspections]);

  const inspectionsLoading =
    inspections.loading || (Boolean(districtId) && !inspections.called);

  const schoolRows = useMemo(() => {
    // Only completed inspections count as "last inspection"
    const events = eventList(inspections.data).filter(
      (event) => event.status === "COMPLETED"
    );
    const latestBySchool = new Map();

    // Inspected within the last 6 months -> follow-up is due
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    function reasonFor(latest) {
      if (!latest) {
        return "No previous inspection";
      }
      if (new Date(latest.occurredAt) > sixMonthsAgo) {
        return "Follow-up due";
      }
      return "Routine due";
    }

    events.forEach((event) => {
      const current = latestBySchool.get(event.orgUnit);
      if (!current || (event.occurredAt ?? "") > (current.occurredAt ?? "")) {
        latestBySchool.set(event.orgUnit, event);
      }
    });

    return (schools.data?.schools?.organisationUnits ?? []).map((school) => {
      const latest = latestBySchool.get(school.id);
      return {
        id: school.id,
        name: school.displayName,
        lastInspection: latest?.occurredAt?.slice(0, 10) ?? "",
        reason: reasonFor(latest),
      };
    });
  }, [inspections.data, schools.data]);

  function toggleSchool(school) {
    setSelectedSchool((current) => (current?.id === school.id ? null : school));
  }

  return (
    <div className={classes.page}>
      <h1 className={classes.title}>School Visit Planner</h1>

      <div className={classes.meta}>
        <span>
          <strong>District:</strong> {DEFAULT_DISTRICT}
        </span>
        <span>
          <strong>Date:</strong> {formatDate(now)} | <strong>Time:</strong>{" "}
          {formatTime(now)}
        </span>
      </div>

      <div className={classes.columns}>
        <SchoolsPanel
          schools={schoolRows}
          loading={districts.loading || schools.loading || inspectionsLoading}
          error={districts.error || schools.error || inspections.error}
          selectedSchool={selectedSchool}
          onToggleSchool={toggleSchool}
        />
        <InspectionsPanel
          inspections={eventList(inspections.data)}
          loading={inspectionsLoading}
          error={inspections.error}
          selectedSchool={selectedSchool}
        />
      </div>

      {/* <PlanInspection
        districts={districtUnits}
        schools={schoolRows}
        loading={districts.loading}
        error={districts.error}
        selectedSchool={selectedSchool}
        onSelectSchool={setSelectedSchool}
      /> */}
    </div>
  );
}

export default VisitPlanner;
