import React, { useEffect, useState } from "react";
import { NoticeBox, SegmentedControl } from "@dhis2/ui";
import { areaText, goalAsksForChange, goalReached } from "../../inspectionRules/standards";
import { DE, DISTRICT, INSPECTION_TYPE_LABELS } from "../../api/constants";
import { useComments } from "../../api/inspections/comments";
import { useGoals } from "../../api/inspections/goals";
import { useSaveInspection } from "../../api/inspections/changeInspections";
import { useInspections } from "../../api/inspections/inspections";
import { latestCompleted, latestRoutine } from "../../api/inspections/helpers";
import { useSchools } from "../../api/schools";
import { AREAS, presenceValues, valuesForAreas, valuesToSave } from "../../inspectionRules/areas";
import { GoalsTab } from "./components/GoalsTab";
import { InspectionTab } from "./components/InspectionTab";
import { ReviewTab } from "./components/ReviewTab";
import { FinishedModal } from "./components/FinishedModal";
import { ConfirmationModal } from "../../components/ConfirmationModal";
import {
  countEmptyFields,
  emptyAreaIds,
  hasWrongValues,
  isInvalid,
  stillMissing,
} from "./validation";
import { followUpGoalBase } from "./goals";
import { useGoalsForm } from "./useGoalsForm";
import { niceDate } from "../../utils/dates";
import classes from "./InspectionForm.module.css";

// Loads the data the form needs, then shows the form.
// The form's state is made in InspectionFormContent, because useState only uses its
// starting value on the first render, so the data must be loaded before that.
export function InspectionForm({ inspection, onCancel, onFinish, onOpenReport, onUnsavedChange }) {
  const {
    inspections,
    loading: inspectionsLoading,
    error: inspectionsError,
    refetch: refetchInspections,
  } = useInspections();
  const { schools, loading: schoolsLoading, error: schoolsError } = useSchools();
  const {
    getComments,
    saveComments,
    loading: commentsLoading,
    error: commentsError,
    saving: commentsSaving,
    saveError: commentsSaveError,
  } = useComments();
  const {
    getGoals,
    saveGoals,
    loading: goalsLoading,
    error: goalsError,
    saving: goalsSaving,
    saveError: goalsSaveError,
  } = useGoals();
  const {
    saveInspection,
    saving: inspectionSaving,
    saveError: inspectionSaveError,
  } = useSaveInspection();

  const saving = inspectionSaving || commentsSaving || goalsSaving;
  const saveError = inspectionSaveError || commentsSaveError || goalsSaveError;

  const error = inspectionsError || schoolsError || commentsError || goalsError;
  if (error) {
    return <p>Could not load data: {error.message}</p>;
  }
  if (inspectionsLoading || schoolsLoading || commentsLoading || goalsLoading) {
    return <p>Loading...</p>;
  }

  const school = schools.find((s) => s.id === inspection.schoolId);
  // The school's newest completed inspection, not counting this one
  const otherInspections = inspections.filter((i) => i.id !== inspection.id);
  const previousInspection = latestCompleted(otherInspections, inspection.schoolId);
  // If the last inspection was a short follow-up, it only has answers for a few areas.
  // The last routine inspection fills in present and count for the rest.
  const lastRoutine = latestRoutine(inspections, inspection);
  const startPresence = {
    ...presenceValues(lastRoutine?.values ?? {}),
    ...presenceValues(previousInspection?.values ?? {}),
  };
  // The newest known answers for every area, for the Goals tab of a follow-up:
  // the last routine inspection's, updated with the previous inspection's
  const lastKnown = {
    values: { ...(lastRoutine?.values ?? {}), ...(previousInspection?.values ?? {}) },
    date: lastRoutine?.date ?? previousInspection?.date,
    fromRoutine: Boolean(lastRoutine),
  };

  // Saves the answers on the DHIS2 event, and the comments and goals in the dataStore.
  // If a save fails, the promise never finishes and saveError says what went wrong.
  async function save(status, values, comments, goals) {
    await saveInspection(inspection, valuesToSave(values), status);
    await saveComments(inspection.id, comments);
    if (goals !== null) {
      await saveGoals(inspection.id, goals);
    }
    // Loads the list again, so every page shows the new status and answers
    await refetchInspections();
  }

  return (
    <InspectionFormContent
      inspection={inspection}
      school={school}
      previousValues={previousInspection?.values ?? {}}
      previousDate={previousInspection?.date}
      previousGoals={previousInspection ? getGoals(previousInspection.id) : null}
      startPresence={startPresence}
      lastKnown={lastKnown}
      initialComments={getComments(inspection.id)}
      previousComments={previousInspection ? getComments(previousInspection.id) : {}}
      initialGoals={getGoals(inspection.id)}
      saving={saving}
      saveError={saveError}
      onSave={save}
      onCancel={onCancel}
      onFinish={onFinish}
      onOpenReport={onOpenReport}
      onUnsavedChange={onUnsavedChange}
    />
  );
}

// Counts start at 0 when there is no answer yet, not even from the last inspection.
// The clean count isn't here: like a condition, it starts empty.
const STARTING_COUNTS = {
  [DE.classroomsTotal]: 0,
  [DE.toilets]: 0,
};

// True if two sets of answers are the same. Compared as text, since a count typed in the form
// can be "4" while DHIS2 gives 4, and an empty field counts as no answer.
function sameValues(a, b) {
  return Object.values(DE).every((id) => String(a[id] ?? "") === String(b[id] ?? ""));
}

function InspectionFormContent({
  inspection,
  school,
  previousValues,
  previousDate,
  previousGoals,
  startPresence,
  lastKnown,
  initialComments,
  previousComments,
  initialGoals,
  saving,
  saveError,
  onSave,
  onCancel,
  onFinish,
  onOpenReport,
  onUnsavedChange,
}) {
  // How a new inspection starts: present and count as last time, everything else empty
  function startValues() {
    return { ...STARTING_COUNTS, ...startPresence };
  }

  // The areas whose goal from the last inspection asked for a change.
  // A follow-up only checks these. Without any, it's a full inspection.
  const previousGoalAreas = previousGoals
    ? AREAS.filter((area) => goalAsksForChange(area, previousValues, previousGoals))
    : [];
  const isShortForm = inspection.type === "FOLLOW_UP" && previousGoalAreas.length > 0;
  const inspectedAreas = isShortForm ? previousGoalAreas : AREAS;

  // A saved draft's own answers replace the starting values
  const initialValues = { ...startValues(), ...inspection.values };

  const [activeTab, setActiveTab] = useState("inspection");
  const [values, setValues] = useState(initialValues);
  // { [area id]: text }
  const [comments, setComments] = useState(initialComments);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isResetInspectionOpen, setIsResetInspectionOpen] = useState(false);
  const [isResetGoalsOpen, setIsResetGoalsOpen] = useState(false);
  const [isFinishedModalOpen, setIsFinishedModalOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  // How many times Review was clicked while something was missing.
  // Each new click scrolls up to the warning again.
  const [missingClicks, setMissingClicks] = useState(0);
  // The areas that were empty at that click. Only these are marked red, so an area
  // that becomes empty later (like a newly ticked one) isn't red until the next click.
  const [missingAreaIds, setMissingAreaIds] = useState([]);

  // Lets the menu warn before leaving, and the browser warn before closing the tab
  useEffect(() => {
    if (!hasUnsavedChanges) {
      return undefined;
    }
    function warnBeforeClosing(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    onUnsavedChange(true);
    window.addEventListener("beforeunload", warnBeforeClosing);
    return () => {
      onUnsavedChange(false);
      window.removeEventListener("beforeunload", warnBeforeClosing);
    };
  }, [hasUnsavedChanges, onUnsavedChange]);

  // What the goals start from and are compared with: this inspection's answers.
  // A follow-up's Goals tab also has the areas it didn't cover, with their last known answers.
  const goalBase = isShortForm
    ? followUpGoalBase(values, lastKnown.values, inspectedAreas)
    : values;

  const goalsForm = useGoalsForm({
    initialGoals,
    initialValues,
    goalBase,
    isShortForm,
    areas: inspectedAreas,
    onChange: () => setHasUnsavedChanges(true),
  });

  // Reset is only offered when it would change something
  const canResetInspection =
    !sameValues(values, startValues()) || Object.values(comments).some((text) => text !== "");

  // Invalid (empty or wrong) stops Review and Finish. Only wrong values block Save.
  // A follow-up only checks its goal areas, so the other areas don't count.
  const hasInvalidAreas = inspectedAreas.some((area) => isInvalid(area, values));

  // In a follow-up: has the area reached last time's goal? 'notChecked' while it isn't filled in.
  function goalStatus(area) {
    if (isInvalid(area, values)) {
      return "notChecked";
    }
    return goalReached(area, previousGoals, values) ? "reached" : "notReached";
  }

  // The tabs are never greyed out. openTab shows what's missing instead.
  const tabs = [
    { label: "Inspection", value: "inspection" },
    { label: "Review", value: "review" },
    { label: "Goals", value: "goals" },
  ];

  // Review and Goals need every field filled in. Otherwise the form stays on the Inspection tab
  // and shows what's missing.
  // Changes are saved as a draft on every tab change, except wrong goals, like the Save button.
  // The save runs in the background, so the tab switches at once.
  function openTab(tab) {
    if (tab !== "inspection" && hasInvalidAreas) {
      setMissingClicks((count) => count + 1);
      setMissingAreaIds(emptyAreaIds(values, inspectedAreas));
      setActiveTab("inspection");
      return;
    }
    if (hasUnsavedChanges && !goalsForm.hasWrong) {
      handleSave();
    }
    if (tab === "goals") {
      goalsForm.start();
    }
    setActiveTab(tab);
  }

  function updateValue(dataElementId, value) {
    setHasUnsavedChanges(true);
    setValues((prev) => ({ ...prev, [dataElementId]: value }));
  }

  function updateComment(areaId, text) {
    setHasUnsavedChanges(true);
    setComments((prev) => ({ ...prev, [areaId]: text }));
  }

  // Answers and comments go back to how the inspection started. The goals are kept.
  function resetInspection() {
    setHasUnsavedChanges(true);
    setValues(startValues());
    setComments({});
    setMissingClicks(0);
    setMissingAreaIds([]);
    setIsResetInspectionOpen(false);
  }

  function resetGoals() {
    goalsForm.reset();
    setIsResetGoalsOpen(false);
  }

  // Saves a draft. It shows under Unfinished in the overview.
  // A follow-up only saves the answers for the areas it checks, not the filled-in ones for the rest.
  async function handleSave() {
    await onSave("ACTIVE", valuesForAreas(values, inspectedAreas), comments, goalsForm.goalsToSave);
    setHasUnsavedChanges(false);
  }

  // Asks first if there are changes that would be lost
  function handleCancel() {
    if (hasUnsavedChanges) {
      setIsCancelModalOpen(true);
    } else {
      onCancel();
    }
  }

  // Saves the inspection as completed, then shows the "Inspection completed!" popup.
  // With empty or wrong goals, nothing is saved and the Goals tab shows what's missing.
  async function handleFinish() {
    if (goalsForm.hasInvalid) {
      goalsForm.showMissing();
      return;
    }
    await onSave(
      "COMPLETED",
      valuesForAreas(values, inspectedAreas),
      comments,
      goalsForm.goalsToSave,
    );
    setHasUnsavedChanges(false);
    setIsFinishedModalOpen(true);
  }

  return (
    <div>
      <h1 className={classes.title}>
        {activeTab === "review"
          ? "Review and Compare Inspections"
          : activeTab === "goals"
            ? "Set Goals for Next Inspection"
            : `${INSPECTION_TYPE_LABELS[inspection.type]} Inspection`}
      </h1>
      <p className={classes.subtitle}>
        <strong>School:</strong> {school?.name} | <strong>District:</strong> {DISTRICT.name}
        {" | "}
        {saving ? "Saving..." : hasUnsavedChanges ? "Unsaved changes" : "All current changes saved"}
      </p>

      <div className={classes.tabs}>
        <SegmentedControl
          ariaLabel="Inspection form"
          options={tabs}
          selected={activeTab}
          onChange={({ value }) => openTab(value)}
        />
      </div>

      {saveError && (
        <div className={classes.notice}>
          <NoticeBox error title="Could not save the inspection">
            {saveError.message}
          </NoticeBox>
        </div>
      )}

      {/* A follow-up planned before its goals were changed, or from old data, has nothing to check */}
      {activeTab === "inspection" && inspection.type === "FOLLOW_UP" && !isShortForm && (
        <div className={classes.notice}>
          <NoticeBox title="No goals to check, so this is a full inspection" />
        </div>
      )}

      {/* Only the active tab is shown, so its filter and page reset when switching tabs */}
      {activeTab === "inspection" && (
        <InspectionTab
          areas={inspectedAreas}
          followUp={
            isShortForm
              ? {
                  date: previousDate,
                  goalText: (area) => areaText(area, previousGoals),
                  goalStatus,
                }
              : null
          }
          values={values}
          previousValues={previousValues}
          previousDate={previousDate}
          comments={comments}
          hasWrongValues={hasWrongValues(values, inspectedAreas)}
          emptyFields={countEmptyFields(values, inspectedAreas)}
          missingClicks={missingClicks}
          missingAreaIds={missingAreaIds}
          missingCount={stillMissing(missingAreaIds, values)}
          saving={saving}
          onValueChange={updateValue}
          onCommentChange={updateComment}
          onReset={canResetInspection ? () => setIsResetInspectionOpen(true) : null}
          onCancel={handleCancel}
          onSave={handleSave}
          onReview={() => openTab("review")}
        />
      )}
      {activeTab === "review" && (
        <ReviewTab
          areas={inspectedAreas}
          values={values}
          previousValues={previousValues}
          comments={comments}
          previousComments={previousComments}
          onBack={() => openTab("inspection")}
          onSetGoals={() => openTab("goals")}
        />
      )}
      {activeTab === "goals" && (
        <GoalsTab
          values={goalBase}
          followUp={
            isShortForm
              ? {
                  checkedAreas: inspectedAreas,
                  lastKnownDate: lastKnown.date,
                  fromRoutine: lastKnown.fromRoutine,
                }
              : null
          }
          comments={comments}
          goals={goalsForm.goals}
          goalAreaIds={goalsForm.goalAreaIds}
          hasWrongGoals={goalsForm.hasWrong}
          emptyGoalFields={goalsForm.emptyCount}
          missingClicks={goalsForm.missingClicks}
          missingAreaIds={goalsForm.missingAreaIds}
          missingCount={goalsForm.missingCount}
          saving={saving}
          onGoalChange={goalsForm.update}
          onToggleGoal={goalsForm.toggle}
          onReset={goalsForm.canReset ? () => setIsResetGoalsOpen(true) : null}
          onBack={() => openTab("review")}
          onSave={handleSave}
          onFinish={handleFinish}
        />
      )}

      {isCancelModalOpen && (
        <ConfirmationModal
          title="Discard changes?"
          message="Your changes to this inspection will be lost."
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          onConfirm={onCancel}
          onCancel={() => setIsCancelModalOpen(false)}
        />
      )}

      {isResetInspectionOpen && (
        <ConfirmationModal
          title="Reset inspection?"
          message={
            previousDate
              ? `All answers and comments go back to how the inspection started. Present and count are filled in from ${niceDate(previousDate)} again.`
              : "All answers and comments go back to how the inspection started."
          }
          confirmLabel="Reset"
          onConfirm={resetInspection}
          onCancel={() => setIsResetInspectionOpen(false)}
        />
      )}

      {isResetGoalsOpen && (
        <ConfirmationModal
          title="Reset goals?"
          message="All goals go back to this inspection's answers, the same as when you first opened Goals."
          confirmLabel="Reset"
          onConfirm={resetGoals}
          onCancel={() => setIsResetGoalsOpen(false)}
        />
      )}

      {isFinishedModalOpen && (
        <FinishedModal
          schoolName={school?.name}
          onBackToOverview={onFinish}
          onOpenReport={onOpenReport}
        />
      )}
    </div>
  );
}
