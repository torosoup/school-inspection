import React from "react";
import { useState } from "react";
import classes from "./Analytics.module.css";
import { DropdownButton, Button, FlyoutMenu, MenuItem, Checkbox, NoticeBox } from "@dhis2/ui";
import { RoutineAnalytics } from "./components/RoutineAnalytics";
import { FollowUpAnalytics } from "./components/FollowUpAnalytics";
import { HeadTeacherReport } from "../../components/HeadTeacherReport";
import { areasWithGoals } from "../../inspectionRules/standards";
import { DISTRICT } from "../../api/constants";
import { useSchools } from "../../api/schools";
import { useInspections } from "../../api/inspections/inspections";
import {
  latestCompleted,
  inspectionsForSchool,
  previousCompleted,
} from "../../api/inspections/helpers";
import { useReportReceipts } from "../../api/inspections/reportReceipts";
import { useGoals } from "../../api/inspections/goals";
import { longDate } from "../../utils/dates";

// The analytics for one school's latest completed inspection, with a banner that says
// whether the head teacher has received its report.
export function Analytics() {
  const { schools, loading: schoolsLoading, error: schoolsError } = useSchools();
  const { inspections, loading: inspectionsLoading, error: inspectionsError } = useInspections();
  const { getReceipt, loading: receiptsLoading, error: receiptsError } = useReportReceipts();
  const { getGoals, loading: goalsLoading, error: goalsError } = useGoals();
  const [schoolId, setSchoolId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [onlyInspected, setOnlyInspected] = useState(true);
  const [showReport, setShowReport] = useState(false);

  const error = schoolsError || inspectionsError || receiptsError || goalsError;
  if (error) {
    return <p>Could not load data: {error.message}</p>;
  }
  if (schoolsLoading || inspectionsLoading || receiptsLoading || goalsLoading) {
    return <p>Loading...</p>;
  }

  // filter for schools with inspection
  const shownSchools = onlyInspected
    ? schools.filter((s) => inspectionsForSchool(inspections, s.id).length > 0)
    : schools;

  // Until a school is picked, show the first one
  const school = shownSchools.find((s) => s.id === schoolId) ?? shownSchools[0];
  if (!school) {
    return <p>No schools found in {DISTRICT.name}.</p>;
  }

  const lastInspection = latestCompleted(inspections, school.id);
  const completedCount = inspectionsForSchool(inspections, school.id).filter(
    (i) => i.status === "COMPLETED",
  ).length;

  // When the latest inspection is a follow-up that checked goals, the page shows the follow-up first
  // and then the last routine inspection. Otherwise it shows the latest inspection as before.
  const previous = lastInspection ? previousCompleted(inspections, lastInspection) : undefined;
  const previousGoals = previous ? getGoals(previous.id) : null;
  const checkedAreas =
    lastInspection?.type === "FOLLOW_UP" && previous
      ? areasWithGoals(previous.values, previousGoals)
      : [];

  // Yellow until the head teacher has received the report, then green with who and when
  function renderReportBanner() {
    const receipt = getReceipt(lastInspection.id);
    const openButton = (
      <Button primary={!receipt} onClick={() => setShowReport(true)}>
        Open latest report
      </Button>
    );
    if (!receipt) {
      return (
        <NoticeBox warning title="The head teacher hasn't received the report yet">
          <div className={classes.banner}>
            <span>
              Inspection of {longDate(lastInspection.date)}. Go through the report with the head
              teacher and record that they received it.
            </span>
            {openButton}
          </div>
        </NoticeBox>
      );
    }
    return (
      <NoticeBox valid title={`Received by ${receipt.name}`}>
        <div className={classes.banner}>
          <span>
            Inspection of {longDate(lastInspection.date)}. The head teacher received the report on{" "}
            {longDate(receipt.date)}.
          </span>
          {openButton}
        </div>
      </NoticeBox>
    );
  }

  return (
    <>
      <div>
        <h1 className={classes.title}>Inspection Analytics: {school.name}</h1>
        <div className={classes.selection}>
          <DropdownButton
            open={menuOpen}
            onClick={({ open }) => setMenuOpen(open)}
            component={
              <FlyoutMenu maxHeight="400px">
                {shownSchools.map((s) => (
                  <MenuItem
                    key={s.id}
                    label={s.name}
                    onClick={() => {
                      setSchoolId(s.id);
                      setMenuOpen(false);
                    }}
                  />
                ))}
              </FlyoutMenu>
            }
          >
            Change school
          </DropdownButton>
          <Checkbox
            label="Only schools with inspections"
            checked={onlyInspected}
            onChange={({ checked }) => setOnlyInspected(checked)}
          />
        </div>
      </div>

      <div className={classes.subtitle}>
        <span>
          <b>District: </b>
          {DISTRICT.name}{" "}
        </span>
        <span>
          <b>Last inspection:</b> {lastInspection ? lastInspection.date : "None"}{" "}
        </span>
        <span>
          <b>Completed:</b> {completedCount}
        </span>
      </div>

      {/* The banner and the cards are about the school's latest completed inspection */}
      {lastInspection ? (
        <>
          <div className={classes.reportBanner}>{renderReportBanner()}</div>
          {checkedAreas.length > 0 ? (
            <FollowUpAnalytics
              inspections={inspections}
              inspection={lastInspection}
              previous={previous}
              previousGoals={previousGoals}
              checkedCount={checkedAreas.length}
              getGoals={getGoals}
            />
          ) : (
            <RoutineAnalytics
              inspections={inspections}
              inspection={lastInspection}
              getGoals={getGoals}
            />
          )}
        </>
      ) : (
        <p>No completed inspection for this school yet.</p>
      )}

      {showReport && (
        <HeadTeacherReport
          inspection={lastInspection}
          schoolName={school.name}
          onClose={() => setShowReport(false)}
        />
      )}
    </>
  );
}
