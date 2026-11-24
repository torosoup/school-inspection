import { useState } from "react";
import { AREAS, areaFields, valuesForAreas } from "../../inspectionRules/areas";
import { goalAsksForChange } from "../../inspectionRules/standards";
import { combineGoals } from "./goals";
import {
  countEmptyFields,
  emptyAreaIds,
  hasWrongValues,
  isInvalid,
  stillMissing,
} from "./validation";

// The Goals tab's state: the inspector's own goals, which "New goal" switches are on,
// and what was missing at the last click on Finish.
// initialValues are the answers the form started with, goalBase what the goals start from and
// are compared with (see InspectionForm). areas are the inspected areas.
// onChange is called on every change, so the form knows there are unsaved changes.
export function useGoalsForm({
  initialGoals,
  initialValues,
  goalBase,
  isShortForm,
  areas,
  onChange,
}) {
  // The inspector's own goal values. null until goals are saved or the Goals tab is first opened, see start.
  // Only the areas whose switch is on use them, see combineGoals.
  const [goals, setGoals] = useState(initialGoals);
  // The areas whose "New goal" switch is on. The switches aren't saved, so a reopened draft
  // switches on the areas where the saved goal differs from the answers.
  const [goalAreaIds, setGoalAreaIds] = useState(() => {
    if (initialGoals === null) {
      return [];
    }
    return AREAS.filter((area) => goalAsksForChange(area, initialValues, initialGoals)).map(
      (area) => area.id,
    );
  });
  // How many times Finish was clicked while a goal was missing, and the areas that were empty then.
  // Only these are marked red, like on the Inspection tab.
  const [missingClicks, setMissingClicks] = useState(0);
  const [missingAreaIds, setMissingAreaIds] = useState([]);

  // The goals as they are shown, or null before the Goals tab is opened
  const shownGoals = goals === null ? null : combineGoals(goalBase, goals, goalAreaIds);

  // The areas whose goals are checked and saved. A follow-up only saves goals for the areas
  // it checked, and for the others whose switch is on.
  const goalAreas = isShortForm
    ? AREAS.filter((area) => areas.includes(area) || goalAreaIds.includes(area.id))
    : AREAS;

  // The first time the Goals tab opens, the goals start as a copy of this inspection's values
  function start() {
    if (goals === null) {
      setGoals({ ...goalBase });
    }
  }

  function update(dataElementId, value) {
    onChange();
    setGoals((prev) => ({ ...prev, [dataElementId]: value }));
  }

  // Switching on opens the area's goal for editing, starting as the same as now.
  // Switching off makes it the same as now again.
  function toggle(area, on) {
    onChange();
    if (on) {
      const sameAsNow = {};
      areaFields(area).forEach((field) => {
        sameAsNow[field] = goalBase[field];
      });
      setGoals((prev) => ({ ...prev, ...sameAsNow }));
      setGoalAreaIds((prev) => [...prev, area.id]);
    } else {
      setGoalAreaIds((prev) => prev.filter((id) => id !== area.id));
    }
  }

  // Goals go back to a copy of this inspection's answers, like when the Goals tab first opens.
  // Every switch is turned off.
  function reset() {
    onChange();
    setGoals({ ...goalBase });
    setGoalAreaIds([]);
    setMissingClicks(0);
    setMissingAreaIds([]);
  }

  // Finish was clicked with empty or wrong goals: remember which are empty, so the tab can show them
  function showMissing() {
    setMissingClicks((count) => count + 1);
    setMissingAreaIds(emptyAreaIds(shownGoals, goalAreas));
  }

  return {
    goals: shownGoals,
    goalAreaIds,
    goalsToSave: shownGoals === null ? null : valuesForAreas(shownGoals, goalAreas),
    // Reset is only offered when it would change something
    canReset: goalAreaIds.length > 0,
    hasInvalid: shownGoals !== null && goalAreas.some((area) => isInvalid(area, shownGoals)),
    hasWrong: shownGoals !== null && hasWrongValues(shownGoals, goalAreas),
    emptyCount: shownGoals === null ? 0 : countEmptyFields(shownGoals, goalAreas),
    missingClicks,
    missingAreaIds,
    missingCount: shownGoals === null ? 0 : stillMissing(missingAreaIds, shownGoals),
    start,
    update,
    toggle,
    reset,
    showMissing,
  };
}
