# School Inspection

A DHIS2 app for school inspectors. Inspectors plan visits, fill in inspections at the school, set goals with the head teacher, and follow up on those goals later.

IN5320, team 11. The app runs on our DHIS2 instance, `research.im.dhis2.org/in5320g11`.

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

## Functionality

The app has four pages in the menu, and a button to plan an inspection.

- **Inspection Overview**: today's visits, and the inspections that are upcoming, unfinished or completed. From here the inspector starts or continues an inspection, sees a school's earlier inspections, opens the report, and plans a follow-up.
- **Inspection Form**: three tabs.
  - *Inspection*: present/count, condition and a comment for each area (classrooms, toilets, water, and so on). Present and count are filled in from the last inspection.
  - *Review*: this inspection next to the last one, with what changed.
  - *Goals*: goals for the next inspection, set together with the head teacher.

  A follow-up only checks the areas that had a goal.
- **Visit Planner**: the schools in the district, as a list or on a map, with why each one should be inspected (follow-up due, routine due, unfinished, never inspected). Selecting a school shows its inspections and their reports.
- **Analytics**: one school's results. For a routine inspection: essentials, condition over time, standards met, and the new goals. For a follow-up: which goals were reached.
- **Schedule Inspection**: plans a routine inspection or a follow-up for a school, with a date and time.
- **Inspection report**: the report the inspector goes through with the head teacher, before leaving the school. It has the answers, comments, goals and analytics, and the inspector records who received it. It can be printed.
- **Christmas mode** (our surprise feature): a switch at the bottom of the menu. It turns on falling snow, a Christmas pattern behind the pages and warmer menu colours. The app remembers the choice in the browser, so it stays on next time.

> TODO: check this list against the final app, and add anything missing.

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

More detail about the data and the DHIS2 API is in [school_inspection/src/api/README.md](school_inspection/src/api/README.md).

> TODO: add a sentence or two on the main design choices, if wanted.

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
  plans/            our plans and requirement checklists
```

Each page folder has the page file at the top and the parts only it uses in `components/`.

Import rules:
- A page never imports from another page. Anything two pages need goes in a shared folder.
- Only `App.jsx` imports from `pages/`.
- Only `api/` talks to DHIS2.

## Missing functionality and known issues

> TODO: compare with the minimum requirements, see [school_inspection/src/plans/checklist.md](school_inspection/src/plans/checklist.md) and the checklists it links to. List what is missing, and what doesn't work as intended.

Known so far:
- About half the schools have no coordinates in DHIS2, so their places on the map are made up.
- Some schools share one point in DHIS2 (the three Rev. J.C. Faye Memorial schools, and the two St. Joseph's schools), so they show as one pin.

## Running the app

From `school_inspection/`:

```bash
yarn install
yarn start    # runs the app locally, against the DHIS2 instance
yarn build    # builds the app for upload to DHIS2
yarn format   # formats the code with Prettier; run before committing
```

> TODO: how to log in (instance URL and user), if the graders need it.
