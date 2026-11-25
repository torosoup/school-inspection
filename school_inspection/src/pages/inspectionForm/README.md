# Inspection Form

The form the inspector fills in at the school. It opens from the Inspection Overview (Start or Continue) and has three tabs: Inspection, Review and Goals. Finish saves the inspection as completed and leads to the report for the head teacher.

## Files

| File | What it does |
| --- | --- |
| `InspectionForm.jsx` | The page. Loads the data, holds the answers, comments and current tab, and saves. |
| `useGoalsForm.js` | The Goals tab's state: the goals, which "New goal" switches are on, and what's missing. |
| `validation.js` | The rules for counts and conditions, and the error texts. |
| `goals.js` | Combines the goals with the answers, and what a follow-up's goals start from. |
| `getDifference.js` | Compares one area with the last inspection, for the Review tab. |
| `components/InspectionTab.jsx` | The Inspection tab: one row per area, with a filter (Facilities, Safety, Learning). |
| `components/ReviewTab.jsx` | The Review tab: the last inspection next to this one. |
| `components/GoalsTab.jsx` | The Goals tab: a goal per area, set with the head teacher. |
| `components/AreaInputs.jsx` | The inputs for one area (present/count and condition), used by Inspection and Goals. |
| `components/FinishedModal.jsx` | "Inspection completed!", with a button to open the report. |
| `components/FormTabs.module.css` | Styles shared by the three tabs, like the footer bar. |

`InspectionForm.jsx` has two parts. `InspectionForm` loads the data, and `InspectionFormContent` is the form itself. The form's state is made after the data has loaded, because `useState` only uses its starting value on the first render.

## The three tabs

1. **Inspection:** for each area, whether it's present (or a count), its condition, and a comment. Present and count start as last time, marked with a star. A follow-up shows last time's goal in each area, and whether it's reached.
2. **Review:** the last inspection next to this one, with what changed. `getDifference` decides each row: improved, condition needs attention, count decreased, no longer present, or no change.
3. **Goals:** the goal for each area for the next inspection. A goal starts as the same as now. Switching on "New goal" lets the inspector change it.

Review and Goals only open when every field is filled in. Otherwise the form stays on the Inspection tab, scrolls to a notice saying what's missing, and marks those areas red.

## Routine and follow-up

A follow-up only checks the areas whose goal from the last inspection asked for a change (see "Routine vs. Follow-up" in the main README). The other areas are left out of the Inspection and Review tabs. On the Goals tab they show their last known answers, so the inspector can still set new goals for them.

A follow-up without any goals to check, for example one planned from old data, works as a full inspection, and the form says so.

## Validation

- Counts are whole numbers from 0 to 999.
- A present area needs a condition (1–4).
- Clean and secure classrooms can't be more than the total.
- A wrong value is marked red with a message, and blocks Save. An empty field isn't red, but the hint under the form counts the fields left, and Review and Finish say which are missing.

The same rules check the goals, since goals have the same shape as the answers.

## Saving

- **Save** keeps a draft. The inspection then shows under Unfinished in the overview.
- **Changing tab** saves a draft automatically, if anything has changed and no goal is wrong. The line under the title says "Saving...", "Unsaved changes" or "All current changes saved".
- **Finish** saves the inspection as completed, then shows "Inspection completed!".
- **Leaving with unsaved changes** asks first: Cancel on the Inspection tab, and the side menu (through `onUnsavedChange` to `App.jsx`). Closing or reloading the browser tab shows the browser's own warning.

Answers are saved on the DHIS2 event. Comments and goals are saved in the dataStore. A follow-up only saves the answers for the areas it checked.
