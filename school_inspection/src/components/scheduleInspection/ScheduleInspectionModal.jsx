import React, { useEffect, useState } from "react";
import { Modal, ModalTitle, ModalContent, ModalActions, Button } from "@dhis2/ui";
import { areasWithGoals } from "../../inspectionRules/standards";
import {
  findPlannedFollowUp,
  followUpDeadline,
  followUpDeadlinePassed,
} from "../../inspectionRules/followUp";
import { useGoals } from "../../api/inspections/goals";
import { useInspections } from "../../api/inspections/inspections";
import { latestCompleted } from "../../api/inspections/helpers";
import { useSchools } from "../../api/schools";
import { usePlanInspection } from "../../api/inspections/planInspection";
import { longDate, today } from "../../utils/dates";
import { PlannedModal } from "./components/PlannedModal";
import { FailedModal } from "./components/FailedModal";
import { FollowUpSummary } from "./components/FollowUpSummary";
import { SchoolField } from "./components/SchoolField";
import { LastInspection } from "./components/LastInspection";
import { TypeField } from "./components/TypeField";
import { DateTimeFields } from "./components/DateTimeFields";
import classes from "./ScheduleInspectionModal.module.css";

// followUp is optional: { schoolId, lastInspected, deadline }.
// With it, the school and type are fixed and only the date and time can be chosen.
export function ScheduleInspectionModal({ open, onClose, followUp }) {
  const [school, setSchool] = useState("");
  const [inspectionDate, setInspectionDate] = useState(today());
  const [inspectionTime, setInspectionTime] = useState("09:00");
  const [inspectionType, setInspectionType] = useState("ROUTINE");

  const { schools, loading: loadingSchools, error: schoolsError } = useSchools();
  const { inspections, loading: loadingInspections, error: inspectionsError } = useInspections();
  const { getGoals, loading: loadingGoals, error: goalsError } = useGoals();

  const { planInspection, error: planError } = usePlanInspection();

  const [view, setView] = useState("form"); // "form", "planned" or "failed"
  const [submitting, setSubmitting] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");

  // planInspection never finishes when it fails, so we watch its error instead
  useEffect(() => {
    if (planError) {
      setSubmitting(false);
      setView("failed");
    }
  }, [planError]);

  const isFollowUp = Boolean(followUp);
  const schoolId = isFollowUp ? followUp.schoolId : school;

  // The chosen school's last completed inspection, and how many of its goals ask for a change
  const lastInspection = schoolId ? latestCompleted(inspections, schoolId) : undefined;
  const lastGoals = lastInspection ? getGoals(lastInspection.id) : null;
  const goalCount = lastInspection ? areasWithGoals(lastInspection.values, lastGoals).length : 0;
  // The follow-up rules are in inspectionRules/followUp.js
  const plannedFollowUp = lastInspection
    ? findPlannedFollowUp(inspections, lastInspection)
    : undefined;
  const lastDeadline = lastInspection ? followUpDeadline(lastInspection) : null;

  // Why Follow-up can't be chosen in the general planner, or "" when it can
  function followUpReason() {
    if (loadingInspections || loadingGoals) {
      return "Loading the school's inspections...";
    }
    if (inspectionsError || goalsError) {
      return "Follow-up isn't available: the school's inspections couldn't be loaded.";
    }
    if (!schoolId) {
      return "Choose a school first.";
    }
    if (!lastInspection || goalCount === 0) {
      return "Follow-up isn't available: the last inspection set no goals to check.";
    }
    if (followUpDeadlinePassed(lastInspection)) {
      return `Follow-up isn't available: the deadline, ${longDate(lastDeadline)}, has passed.`;
    }
    if (plannedFollowUp) {
      return "Follow-up isn't available: a follow-up is already planned for this school.";
    }
    return "";
  }

  const reason = isFollowUp ? "" : followUpReason();
  // Follow-up goes back to Routine when it can't be chosen, like after changing to another school
  const type = isFollowUp || (inspectionType === "FOLLOW_UP" && !reason) ? "FOLLOW_UP" : "ROUTINE";
  // The latest date for a follow-up: six months after the last inspection
  const deadline = isFollowUp ? followUp.deadline : lastDeadline;

  // DHIS2 only accepts inspections for schools with the program (rule E1029)
  const schoolsInProgram = schools.filter((schoolOption) => schoolOption.inProgram);

  const selectedSchool = schools.find((schoolOption) => schoolOption.id === schoolId);

  function resetForm() {
    setSchool("");
    setInspectionDate(today());
    setInspectionTime("09:00");
    setInspectionType("ROUTINE");
    setValidationMessage("");
    setView("form");
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  // What's wrong with the chosen date, or "" when it's fine. Shown under the date right away,
  // so switching to Follow-up after choosing a late date shows the problem at once.
  function dateProblem() {
    if (inspectionDate && inspectionDate < today()) {
      return "The date can't be in the past.";
    }
    if (type === "FOLLOW_UP" && inspectionDate > deadline) {
      return `The follow-up must happen by ${longDate(deadline)}, 6 months after the last inspection.`;
    }
    return "";
  }
  const dateError = dateProblem();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!schoolId || !inspectionDate || !inspectionTime) {
      setValidationMessage("Please fill in all required fields.");
      return;
    }
    // The message is already shown under the date
    if (dateError) {
      setValidationMessage("");
      return;
    }

    setValidationMessage("");
    setSubmitting(true);

    await planInspection({
      schoolId,
      date: inspectionDate,
      time: inspectionTime,
      type,
    });

    setSubmitting(false);
    setView("planned");
  };

  if (!open) return null;

  if (view === "planned") {
    return (
      <PlannedModal
        schoolName={selectedSchool?.name}
        location={selectedSchool?.location}
        date={inspectionDate}
        time={inspectionTime}
        type={type}
        onPlanAnother={isFollowUp ? null : resetForm}
        onDone={handleClose}
      />
    );
  }

  if (view === "failed") {
    return <FailedModal onBack={() => setView("form")} onClose={handleClose} />;
  }

  return (
    <Modal onClose={handleClose}>
      <ModalTitle>
        <span className={classes.title}>{isFollowUp ? "Plan follow-up" : "Plan inspection"}</span>
      </ModalTitle>

      <ModalContent>
        <p className={classes.intro}>
          {isFollowUp
            ? "Choose when to visit."
            : "Add a school visit to your plan. You can change it later"}
        </p>

        <form id="inspection-form" onSubmit={handleSubmit}>
          {isFollowUp && (
            <FollowUpSummary
              school={selectedSchool}
              lastInspected={followUp.lastInspected}
              deadline={followUp.deadline}
            />
          )}

          {!isFollowUp && (
            <>
              <SchoolField
                schools={schoolsInProgram}
                loading={loadingSchools}
                error={schoolsError}
                value={school}
                onChange={setSchool}
              />
              <LastInspection
                schoolChosen={Boolean(schoolId)}
                inspection={lastInspection}
                goalCount={goalCount}
                plannedFollowUp={plannedFollowUp}
              />
              <TypeField
                value={type}
                onChange={setInspectionType}
                followUpDisabledReason={reason}
              />
            </>
          )}

          <DateTimeFields
            date={inspectionDate}
            time={inspectionTime}
            maxDate={type === "FOLLOW_UP" ? deadline : undefined}
            dateError={dateError}
            dateHint={
              !isFollowUp && type === "FOLLOW_UP"
                ? `Latest date: ${longDate(deadline)} (6 months after the last inspection)`
                : undefined
            }
            onDateChange={setInspectionDate}
            onTimeChange={setInspectionTime}
          />

          {validationMessage && (
            <p role="alert" className={classes.validationMessage}>
              {validationMessage}
            </p>
          )}
        </form>
      </ModalContent>

      <ModalActions>
        <Button onClick={handleClose} disabled={submitting}>
          Cancel
        </Button>

        <Button
          primary
          type="submit"
          form="inspection-form"
          disabled={loadingSchools || Boolean(schoolsError) || schools.length === 0 || submitting}
        >
          {submitting ? "Adding..." : "Add to plan"}
        </Button>
      </ModalActions>
    </Modal>
  );
}
