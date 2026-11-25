# School Inspection

A DHIS2 app for school inspectors. Inspectors plan visits, fill in inspections at the school, set goals with the head teacher, and follow up on those goals later.

IN5320, team 11. The app runs on our DHIS2 instance, `research.im.dhis2.org/in5320g11`.

## Functionality

The menu has three pages and a button to plan an inspection. The inspection form opens from the overview.

- **Inspection Overview**: today's visits, and the inspections that are upcoming, unfinished or completed. From here the inspector starts or continues an inspection, sees a school's earlier inspections, opens the report, and plans a follow-up. Inspections can be deleted, and unfinished ones can have their answers cleared.
- **Inspection Form**: three tabs.
  - *Inspection*: present/count, condition and a comment for each area (classrooms, toilets, water, and so on). Present and count are filled in from the last inspection.
  - *Review*: this inspection next to the last one, with what changed.
  - *Goals*: goals for the next inspection, set together with the head teacher.

  A follow-up only checks the areas that had a goal. Changes are saved as a draft when switching tabs.
- **Visit Planner**: the schools in the district, as a list or on a map. The schools that need a visit most come first: overdue visits, never inspected, unfinished and follow-up due. Schools with a visit already planned come last. Selecting a school shows its inspections and their reports.
- **Analytics**: one school's results. For a routine inspection: essentials, condition over time, standards met, and the new goals. For a follow-up: which goals were reached.
- **Schedule Inspection**: plans a routine inspection or a follow-up for a school, with a date and time.
- **Inspection report**: the report the inspector goes through with the head teacher, before leaving the school. It has the answers, comments, goals and analytics, and the inspector records who received it. It can be printed.
- **Christmas mode** (a small extra, not a surprise feature): a switch at the bottom of the menu. It turns on falling snow, a Christmas pattern behind the pages and warmer menu colours. The app remembers the choice in the browser, so it stays on next time.

## Our assumptions and main decisions
### Routine vs. Follow-up

The assignment says a follow-up is for a school inspected in the last six months, and builds on that inspection. How to tell the two types apart was up to us.

**Our decision: a follow-up checks the goals from the last inspection.**

A school can get a follow-up when:
1. its last inspection set at least one goal that asks for a change, and
2. no follow-up is planned for it yet.

Every other inspection is routine. The follow-up must happen within six months of the last inspection.

| | Routine | Follow-up |
| --- | --- | --- |
| Areas checked | All areas | Only the areas that had a goal |
| The form shows | Last inspection's answers | Last inspection's goals, and whether each is reached |
| New goals | For every area | For every area. Areas the follow-up didn't check show their last known answers. |
| Report and Analytics | Results for all areas | Which goals were reached, and the new goals |

How it works in the app:
- **Planning:** the inspector chooses Routine or Follow-up. If the school has no goals to check, Follow-up can't be chosen, and the app says why. The Completed tab also has a "Plan follow-up" button.
- **Deadline:** the Completed tab shows the time left. It turns red when the deadline is close, and grey once it has passed.
- **Storage:** DHIS2 events have no type field. We keep a list of the follow-up inspections in the dataStore; anything not on the list is routine. See [inspectionTypes.md](school_inspection/src/api/inspections/types/inspectionTypes.md).

### The inspector's cluster

The visit planner should show the schools in the inspector's cluster. Our instance's levels are National, Region, District and Schools, with no cluster level.

**Our decision: the district (Banjul, 35 schools) is the inspector's cluster.**

## How we meet the requirements

From the [project case](https://www.uio.no/studier/emner/matnat/ifi/IN5320/h26/project/case/index.html). We chose the additional requirements **School visit planner** and **School inspection analytics**. They go well together: the planner decides which school to visit next, and the analytics and report show what the visit found.

### Compulsory requirements

| Requirement | How the app does it |
| --- | --- |
| Routine and follow-up inspections | Both are supported. A follow-up checks the goals from the last inspection, see [Routine vs. Follow-up](#routine-vs-follow-up). |
| Data capture tied to the School Inspection event program | Each inspection is an event in the program. The form saves its answers through the DHIS2 `tracker` API. |
| Basic validation and feedback | Counts must be whole numbers from 0 to 999. A present area needs a condition. The number of clean classrooms can't be more than the total. Wrong fields turn red with a message, and Review and Finish say which fields are still missing. Condition values from DHIS2 outside 1–4 are shown as "Invalid value". |
| Review all data before submitting | The Review tab shows this inspection next to the last one and highlights what changed. The inspection is only completed with Finish, on the Goals tab. |
| Paper workflow, no DHIS2 jargon | The app follows the inspector's workflow from the case: plan the visit (Visit Planner, Schedule Inspection), inspect and record (Inspection tab), agree on an action plan with the head teacher (Goals tab), and give feedback before leaving (the report). It uses the inspector's words: *inspection*, *school*, *district*, *area*, *condition*, *goals*, and *planned / unfinished / completed*, instead of DHIS2's *event*, *org unit*, *data element* and *SCHEDULE / ACTIVE / COMPLETED*. |

### School visit planner

| Minimum requirement | How the app does it |
| --- | --- |
| Show the schools in the inspector's cluster, based on parameters we can justify | The district (Banjul) is the cluster, see [The inspector's cluster](#the-inspectors-cluster). The list is sorted by need: overdue visits, never inspected, unfinished, follow-up due, then the longest since the last inspection. Schools with a visit already planned come last, since they don't need planning. Each school shows its reason, and the list can be filtered by reason and to the schools with the inspection program. See the [Visit Planner README](school_inspection/src/pages/visitPlanner/README.md). |
| An inspection plan with the school's location, date/time and type | The Schedule Inspection window: school, its location, date, time, and Routine or Follow-up. Follow-up is only offered when there are goals to check, and has a six-month deadline. |
| Schools on a map or a landing page | The Visit Planner has a List and a Map tab. The map uses `@dhis2/maps-gl`. |
| Selecting a school shows data from its previous inspection | Selecting a school, in the list or by clicking its pin, shows its inspections. View opens the full report of an inspection. The schedule window also shows the school's last inspection and its goals. |

### School inspection analytics

| Minimum requirement | How the app does it |
| --- | --- |
| A dashboard with indicators from the inspection | The Analytics page, per school. For a routine inspection: essentials, condition over time, a comparison with our standards (condition at least Good, at least 80% of classrooms clean and secure), and a summary with the new goals. For a follow-up: which goals were reached. |
| An inspection report for the head teacher at the end of the inspection | After Finish, the inspector can open the report straight away. It has the answers, comments, goals and analytics, and can be printed. Head teachers don't use the app, so the inspector records who received the report and when. |
| External libraries for the charts | `recharts` |

We use made-up data in two places. Schools without coordinates in DHIS2 get a made-up point in Banjul, so they can be shown on the map. The inspections already on our instance had no type, so we marked nine of them, at Albion LBS, Bethel LBS and Atta Awun Islamic LBS, as follow-ups. The inspections in [demo-data/](demo-data/README.md) are also made up, for showing the app.

### Surprise feature

We didn't build a surprise feature. The case says to only prioritise one when the compulsory and the two additional requirements are fully covered. We chose to spend the time on doing those well instead, for example the follow-up rule, sorting the visit planner by need, and the report the head teacher receives before the inspector leaves.

Christmas mode is a small extra, just for fun: a switch in the menu turns on falling snow, a Christmas background and warmer menu colours. It uses the `react-snowfall` library and our own CSS on top of the DHIS2 UI menu.

## How it is implemented

A React app built on the DHIS2 app platform (`@dhis2/cli-app-scripts`).

- **Data**:
  - Each inspection is an event in the *School Inspection* event program, saved through the DHIS2 `tracker` API.
  - Data DHIS2 has no place for (inspection type, goals, comments and report receipts) is saved in the DHIS2 dataStore.
  - `DataProvider` loads the data once and shares it with every page.
- **Libraries**:
  - `@dhis2/app-runtime` talks to DHIS2.
  - `@dhis2/ui` is the design system.
  - `@dhis2/maps-gl` draws the map.
  - `recharts` draws the charts.
- **Map**: schools without coordinates in DHIS2 get a made-up point in Banjul from `src/api/defaultSchoolCoordinates.json`.
- **Small screens**: below 900px the side menu folds into a Menu button, and narrow tables show each row as a card. The printed report always uses normal tables.

More detail about the data and the DHIS2 API is in [school_inspection/src/api/README.md](school_inspection/src/api/README.md). Each page folder has a README with its files and logic:
- [Inspection Overview](school_inspection/src/pages/inspectionOverview/README.md): the tabs, deleting and the follow-up deadline
- [Inspection Form](school_inspection/src/pages/inspectionForm/README.md): the tabs, validation and saving
- [Visit Planner](school_inspection/src/pages/visitPlanner/README.md): how the schools are sorted
- [Analytics](school_inspection/src/pages/analytics/README.md): the cards, our minimum standard and the comparisons

### Folder structure

```
school_inspection/src/
  App.jsx, Navigation.jsx
  api/              everything that talks to DHIS2 (see its README)
  pages/            one folder per page: inspectionOverview, inspectionForm, visitPlanner, analytics
  components/       UI used by more than one page, like Table, InspectionReport, scheduleInspection
  inspectionRules/  our rules about inspections: the areas, the standards, condition text
  utils/            general helpers: dates, pagination
  assets/           images used by the whole app
```

Each page folder has the page file at the top and the parts only it uses in `components/`.

Import rules:
- A page never imports from another page. Anything two pages need goes in a shared folder.
- Only `App.jsx` imports from `pages/`, except the report for the head teacher (`components/InspectionReport.jsx`), which reuses the Analytics cards.
- Only `api/` talks to DHIS2.

## Missing functionality and known issues

- **Reporting to the district education officer:** in the case's workflow, the inspector reports to the district education officer. The app has no role or view for the officer. Head teachers don't use the app either: the inspector records that they received the report.
- **Two people saving at once:** goals, comments, report receipts and inspection types are saved in the dataStore as one list each. If two people save at the same time, the last save wins.
- **Map:** about half the schools have no coordinates in DHIS2, so their places on the map are made up. Some schools share one point in DHIS2 (the three Rev. J.C. Faye Memorial schools, and the two St. Joseph's schools), so they show as one pin.
- **Failed saves:** the app shows the error, but doesn't try again by itself. The inspector has to save again.

## Running the app

From `school_inspection/`:

```bash
yarn install
yarn start    # runs the app locally, against the DHIS2 instance
yarn build    # builds the app for upload to DHIS2
yarn test     # checks that the app renders
yarn format   # formats the code with Prettier; run before committing
```

### Demo data

[demo-data/](demo-data/README.md) has example inspections for showing the app on 1 December 2026: an overdue visit, a school never inspected, an unfinished inspection, follow-ups due and missed, and a received report. Its README says how to import them into DHIS2.
