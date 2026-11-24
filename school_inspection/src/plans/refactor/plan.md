# Frontend refactor: plan

We built the pages separately, so the code is organised in different ways. This plan makes the structure the same everywhere, so it is easier to read, find things and see what is shared.

## Problems today
- **Pages import from inside other pages.** `HeadTeacherReport` lives in `analytics/` but the Inspection page uses it. `areas.js`, `conditionText.js`, `dates.js` and `Table` sit deep in `inspection/components/...`, but Analytics and Schedule import them (`../../../inspection/components/InspectionForm/areas`). The folders don't show what is shared.
- **Three windows show one inspection's answers:** `visitplanner/InspectionReportModal`, `inspection/components/InspectionOverview/HistoryModal` and `analytics/components/report/HeadTeacherReport`.
- **Two sets of date helpers:** `formatDate` in `visitplanner/utils.js`, and `niceDate` and the rest in `inspection/dates.js`.
- **Two ways to build a table:** the shared `Table` in `inspection/components/shared/`, and `DataTable` used directly in Visit Planner.
- **Mixed names and layouts:** `visitplanner`, `scheduleInspection`, `over_time`. Some pages have a `components/` folder, some are flat.
- **Mixed code style:** `'` without semicolons in some files, `"` with semicolons in others, sometimes in the same folder. There is no formatter.

## Target structure

```
src/
  App.jsx
  Navigation.jsx
  api/                  talks to DHIS2 (unchanged)
  pages/                one folder per page
    inspectionOverview/
    inspectionForm/
    visitPlanner/
    analytics/
  components/           UI used by more than one page, or not about one page
    scheduleInspection/ the Schedule Inspection window, opened from the menu and the Completed tab
  inspectionRules/      our rules about inspections, no UI
  utils/                general helpers, nothing about inspections
  assets/               images used by the whole app
  plans/
```

Images follow the same rule as components: an image used by one page lives in that page's folder, next to the file that uses it. Only images used by the whole app go in `assets/`.

Every page folder looks the same:

```
pages/visitPlanner/
  VisitPlanner.jsx          the page itself
  VisitPlanner.module.css
  components/               parts used only by this page
```

### Import rules
- A page may import from `components/`, `inspectionRules/`, `utils/` and `api/`.
- A page never imports from another page. If two pages need the same thing, it moves to one of the shared folders.
- Only `App.jsx` imports from `pages/`.
- Only `api/` talks to DHIS2.

## Where files go

### Shared folders

| Now | New place | Used by |
| --- | --- | --- |
| `inspection/components/InspectionForm/areas.js` | `inspectionRules/areas.js` | Inspection, Analytics, Schedule |
| `inspection/components/InspectionForm/conditionText.js` | `inspectionRules/conditionText.js` | Inspection, Analytics |
| `analytics/standards.js` | `inspectionRules/standards.js` | Analytics, Inspection, Schedule |
| `inspection/dates.js` | `utils/dates.js` | Inspection, Analytics, Schedule |
| `formatDate`, `formatTime`, `useNow` in `visitplanner/utils.js` | `utils/dates.js` | Visit Planner |
| `paginate`, `pageCount` in `visitplanner/utils.js` | `utils/paginate.js` | Visit Planner |
| `inspection/components/shared/Table.jsx` | `components/Table.jsx` | Inspection, Analytics |
| `inspection/components/shared/ConfirmationModal.jsx`, `Filter.jsx`, `Toolbar.jsx`, `Shared.module.css` | `components/` | Inspection (but not about one page) |
| `analytics/components/report/HeadTeacherReport.jsx` (+ css) | `components/HeadTeacherReport.jsx` | Analytics, Inspection |
| `imgs/christmas-content-bg-2.jpeg` | `assets/christmas-background.jpeg` | `App.module.css` (Christmas mode) |

`validation.js` and `getDifference.js` are only used by the inspection form, so they stay in `pages/inspectionForm/`.

### Pages

| Now | New place |
| --- | --- |
| `inspection/InspectionOverview.jsx` + `inspection/components/InspectionOverview/` | `pages/inspectionOverview/` |
| `inspection/InspectionForm.jsx` + `inspection/components/InspectionForm/` | `pages/inspectionForm/` |
| `visitplanner/` | `pages/visitPlanner/`, with the panels and modals in `components/`. The two pin images move with `SchoolMap.jsx` to `components/`. |
| `analytics/` | `pages/analytics/`, with `over_time/` renamed to `overTime/` |
| `scheduleInspection/` | `components/scheduleInspection/`: not a page in the menu, and both the menu and the Completed tab open it |

### Names
- Folders: camelCase (`visitPlanner`, `overTime`).
- Components and their CSS: PascalCase (`SchoolMap.jsx`, `SchoolMap.module.css`).
- Other JS files: camelCase (`dates.js`, `paginate.js`).

## Steps

Steps 1–3 were their own PRs. Steps 4–7 go in one PR, with one commit per item, so it can be reviewed commit by commit.

- [x] **1. Remove unused files.** Nothing imports these, so they don't need to be formatted or moved:
  - `visitplanner/PlanInspection.jsx` (125 lines): the old plan form, replaced by the Schedule Inspection window. Also remove its commented-out import and use in `VisitPlanner.jsx`.
  - (`api/dummyData.js` and `api/test_api.jsx` were already removed in PR #16.)
- [x] **2. Code style.** Add Prettier with one config and format every file. No other changes in this PR. Chosen: 2 spaces, 100-character lines, `"` and semicolons. Run `yarn format` before committing.
- [x] **3. Shared folders.** Move the files in "Shared folders" above and fix the imports. Only moves, no code changes.
- [x] **4. Pages.** Move the pages into `pages/` with the new names. Only moves and imports.
- [ ] **5. Merge duplicates,** one commit each, tested in the browser. Only changes that make the code shorter or simpler:
  - [x] One set of date helpers in `utils/dates.js`. The Visit Planner uses `today()` and `addMonths()` instead of its own `new Date()`.
  - [x] Visit Planner uses the shared `Table`, `Filter` and `Toolbar` instead of building its own from `DataTable` and `SingleSelect`. The shared toolbar and pager have a white background.
  - [x] One report for one inspection, everywhere:
    - Rename `components/HeadTeacherReport.jsx` (+ css) to `components/InspectionReport.jsx`: the full report with answers, comments, goals, analytics and "Received by".
    - The Visit Planner's View button opens `InspectionReport`. Delete `pages/visitPlanner/components/InspectionReportModal.jsx` (about 110 lines, with its own copy of the area list).
    - `HistoryModal` stays: the Completed tab's window for moving between a school's earlier inspections.
  - [x] New `components/InspectionResults.jsx`: one inspection's Area / Present/Count / Condition / Comments table. `InspectionReport` and `HistoryModal` both use it, so the answers look the same in both.
  - [x] Rename the Analytics page's two card groups, so they don't clash with `InspectionResults`: `ResultCards` → `RoutineAnalytics` (a routine inspection) and `FollowUpResults` → `FollowUpAnalytics` (a follow-up). The CSS file they share, `ResultCards.module.css`, becomes `AnalyticsCards.module.css`. The single cards (`Essential`, `OverTimeChart`, …) keep their names.
  - [x] Visit Planner shows statuses as a DHIS2 icon + text, like the rest of the app, instead of coloured text.
  - [x] Inside `pages/inspectionOverview/`: one small component for the red warning icon + "date (time ago)", which `CompletedTab` and `UnfinishedTab` both build today.
- [x] **5b. One follow-up rule.** The rule "when does a school get a follow-up" was written three times: in the Completed tab, the schedule window and the Visit Planner (which only checked "inspected in the last six months"). It is now in `inspectionRules/followUp.js` (`hasGoalsToCheck`, `followUpDeadline`, `followUpDeadlinePassed`, `findPlannedFollowUp`), and all three use it. The schedule window no longer allows a follow-up after the deadline, like the Completed tab. The Visit Planner shows "Follow-up due" only when the last inspection set goals to check, and the new reason "Up to date" for a school inspected in the last six months with nothing to follow up.
- [x] **6. Split `InspectionForm.jsx`** (570 lines, now 456), one commit each, tested in the browser. The form works the same afterwards:
  - [x] Move the plain helper functions out of the file. The checks (`hasEmptyField`, `isInvalid`, `countEmptyFields`, `hasWrongValues`) go to `validation.js`, next to `isValidCount`. `combineGoals` and `followUpGoalBase` go to a new `goals.js`. `validation.js`, `goals.js` and `getDifference.js` live next to `InspectionForm.jsx`, since they are not components.
  - [x] Move the Goals tab's state (`goals`, `goalAreaIds`, `missingGoalClicks`, `missingGoalAreaIds`) and its functions (`updateGoal`, `toggleGoal`, `resetGoals`, `shownGoals`, `goalsToSave`) into a custom hook, `useGoalsForm`, in its own file. About −100 lines.
  - ~~Move the lines that find the previous inspection, the start values and the last known answers into one function in `api/inspections/helpers.js`.~~ Dropped: the start values use `presenceValues` from `inspectionRules/`, which `api/` shouldn't depend on, so they must stay in the form. Moving the rest would save about 8 lines in the form but add about 20 in `helpers.js`.
- [x] **7. Main `README.md`** at the root of the repo: the app's functionality, how it is implemented (with the folder structure and import rules), missing functionality, and how to run it. It links to `api/README.md`. Every README is called `README.md`; where it is shows what it covers.

After each step: `yarn build` passes, and every page opens and works as before.