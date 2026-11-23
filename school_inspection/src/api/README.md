# API

This folder is the only place in the app that talks to DHIS2. Pages call the hooks here and get back plain JavaScript objects, so they don't need to know how DHIS2 stores things.

```jsx
const { schools, loading, error } = useSchools();
const { inspections, loading, error } = useInspections();
```

## DHIS2 in short

DHIS2 is a system for collecting and reporting health and education data. Our instance is `research.im.dhis2.org/in5320g11` (version 2.42.6). These are the parts of DHIS2 that our app uses:

| DHIS2 term | What it means for us |
| --- | --- |
| **Organisation unit** (org unit) | A place where data comes from, like a country, district or school. Places are nested inside each other like folders: a district contains schools. Every school is an org unit. |
| **Level** | How deep an org unit is in the tree. Schools are level 4. |
| **Program** | A form that people fill in again and again. Ours is "School Inspection". |
| **Event** | One record in a program. In our program, **one event is one inspection**. It can be planned, started or completed. Each event belongs to one org unit: the school that was inspected. |
| **Data element** | One question on the form, like "Toilets condition". Each has an ID like `IVFiIObhvFO`. |
| **Data value** | The answer to one question in one event. |
| **dataStore** | A key-value store where apps can save their own JSON. We use it for data DHIS2 has no place for. |

Everything in DHIS2 has an 11-character ID, like `RlPlK44dtoo`. The IDs we need are in [constants.js](constants.js).

### Event statuses

An event's `status` is one of:

- `SCHEDULE`: planned for a future date
- `OVERDUE`: planned, but the date has passed
- `ACTIVE`: started, but not finished
- `COMPLETED`: finished

The charts and "last inspection" only use `COMPLETED` inspections.

### Rules DHIS2 checks when saving events

We found these on our instance (2.42.6) when saves were refused. DHIS2 answers `409 Conflict` and lists the errors under `validationReport.errorReports` in the response.

| Error | Rule | What it means for us |
| --- | --- | --- |
| `E1316` | An event can't go from `ACTIVE` back to `SCHEDULE`. | A started inspection can never become a planned visit again. "Clear answers" only removes the answers, so the inspection stays under Unfinished. |
| `E1315` | A `SCHEDULE` event can't have data values, not even empty ones. | Never send `dataValues` for a planned visit. |
| `E1031` | Every event needs `occurredAt`, even a planned visit (`SCHEDULE`). | Send the date the inspection happened. For a planned visit, send the planned date, the same as `scheduledAt`. |
| `E1082` | A deleted event can't be changed or brought back, not even by a superuser. | Delete is permanent. To restore one, create it again with a new ID (for example in the Import/Export app, Event import). |
| `E1029` | An event's school must be assigned to the program. | Events for a school that isn't assigned anymore can't be created. |

### Everything is text

DHIS2 sends every data value as a string: `"3"`, `"true"`, `"false"`. We convert them to real numbers and booleans in `toValue` in [inspections.js](inspections.js), so pages can write `value >= 3` or `if (value)`.

### Talking to DHIS2 from React

We use `@dhis2/app-runtime`, which handles the server address and login for us:

- `useDataQuery(query)` reads data. It returns `{ data, loading, error }`.
- `useDataMutation(mutation)` writes data. It returns a function you call to save.

A query names a `resource` (an API endpoint) and its `params`:

```js
const query = {
  schools: {
    resource: "organisationUnits",
    params: { fields: "id,displayName", paging: false },
  },
};
```

- `fields` picks which fields to send back. Without it, DHIS2 only sends a few default fields.
- `paging: false` sends everything at once. Without it, DHIS2 only sends the first 50.

## Files

| File | What it does |
| --- | --- |
| [constants.js](constants.js) | IDs from our instance: program, district, data elements, the 1–4 condition labels, and `isValidCondition` to catch values outside 1–4 |
| [schools.js](schools.js) | `useSchools()`: the schools in the district |
| [inspections.js](inspections.js) | `useInspections()` and helpers for one school's inspections |
| [dataStore/inspectionTypes.js](dataStore/inspectionTypes.js) | Whether an inspection is routine or a follow-up |
| [events.js](events.js) | Creating, saving and deleting inspections (events) through the `tracker` endpoint |
| [planInspection.js](planInspection.js) | `usePlanInspection()`: plans an inspection and saves its type in one go |
| [dataStore/goals.js](dataStore/goals.js) | Goals agreed with the head teacher after an inspection |
| [dataStore/comments.js](dataStore/comments.js) | The inspector's comments on each area of an inspection |
| [dataStore/reportReceipts.js](dataStore/reportReceipts.js) | Who received an inspection's report, and when |
| [dummyData.js](dummyData.js) | Made-up data from before the API was ready. Its shapes are a bit different from the real hooks. |
| [test_api.jsx](test_api.jsx) | A page for trying out queries |

## Schools

`useSchools()` asks for org units at level 4 whose parent is our district (Banjul), sorted by name.

```js
schools = [
  { id: "Shc3qNhrPAz", name: "Albion LBS", location: "Banjul", inProgram: true },
  ...
]
```

`location` is the name of the school's parent org unit. Since we only ask for schools in our district, it's always the district name.

`inProgram` is `true` if the school has the School Inspection program assigned. DHIS2 only accepts inspections for those schools (rule `E1029`), so the schedule form only lists schools where `inProgram` is `true`.

Our instance has no "cluster" level, so we use the district as the cluster.

## Inspections

`useInspections()` asks `tracker/events` for every School Inspection event in the district. `orgUnitMode: "DESCENDANTS"` means "the district and everything under it", which is all its schools.

Each event is turned into an inspection like this:

```js
{
  id: "a26Q3Alb005",
  schoolId: "Shc3qNhrPAz",
  status: "COMPLETED",
  type: "ROUTINE",       // or "FOLLOW_UP", from the dataStore
  date: "2026-09-15",
  time: "09:00",
  values: {
    IVFiIObhvFO: 3,      // toilets condition
    nKaKsAC77ZF: true,   // anti-bullying policy
    ...
  },
  occurredAt: "2026-09-15T09:00:00.000", // as DHIS2 sends it (the planned date if not started)
  scheduledAt: "2026-09-15T00:00:00.000",
}
```

- `date` is when the inspection happened (`occurredAt`), or when it's planned (`scheduledAt`) if it hasn't happened yet.
- `values` is looked up by data element ID: `inspection.values[DE.toiletsCondition]`.
- A question nobody answered is missing from `values`, so it's `undefined`.

### Helpers

The hook gives you every inspection in the district. These helpers narrow it down:

```js
inspectionsForSchool(inspections, schoolId)  // all of one school's inspections
latestCompleted(inspections, schoolId)       // the newest completed one, or undefined
previousCompleted(inspections, inspection)   // the school's completed one before this one, or undefined
conditionsHistory(inspections, schoolId, [DE.labCondition, DE.waterCondition])
// for charts: [{ date: "2026-01-20", gzhjCMe7OyS: 2, SGbTS4E9ou3: 3 }, ...], oldest first
// values outside 1–4 are left out

invalidConditions(inspections, schoolId, [DE.labCondition, DE.waterCondition])
// the values that were left out: [{ date: "2026-03-10", id: "gzhjCMe7OyS", value: 5 }, ...]
```

### Planning an inspection

`usePlanInspection()` creates a planned inspection (a `SCHEDULE` event) and saves its type:

```jsx
const { planInspection, error } = usePlanInspection();
const id = await planInspection({ schoolId: "Shc3qNhrPAz", date: "2026-09-15", time: "09:00", type: "FOLLOW_UP" });
```

It does three things in this order:

1. Makes a new ID with `useGenerateEventId()`. It asks `tracker/events/<id>` whether an event already has the ID, and a 404 means it's free.
2. Saves the type with `setType()`. If this fails, nothing has been created yet.
3. Creates the event with `useCreateInspection()`. If this fails, the type is removed again with `removeType()`.

So the user only ever sees success or failure, and an inspection never exists without its type.

The event is sent with the planned date as both `scheduledAt` and `occurredAt` (rule `E1031`), and without `dataValues` (rule `E1315`).

## dataStore

DHIS2 events have no "type" field and no place for goals, comments or report receipts, so we save these in the dataStore under the namespace `school-inspection`:

| Key | Contents |
| --- | --- |
| `inspection-types` | Which inspection IDs are follow-ups. See [dataStore/inspectionTypes.md](dataStore/inspectionTypes.md). |
| `goals` | Goals for each inspection, in the same shape as `values`: `{ "<inspection id>": { "<data element id>": value } }` |
| `comments` | Comments for each inspection: `{ "<inspection id>": { "<area id>": "text" } }`. The area IDs are in `inspection/components/InspectionForm/areas.js`. |
| `report-receipts` | Who received each inspection's report, and when: `{ "<inspection id>": { name: "Fatou Jallow", date: "2026-11-23" } }`. Head teachers don't use the app, so the inspector records it in the report. No entry means not received yet. |

All four hooks work the same way:

1. Read the key.
2. If DHIS2 answers 404 (the key doesn't exist yet), create it once with a default value.
3. A save replaces the whole value. If two people save at the same time, the last save wins and the other change is lost.

```jsx
const { getType, setType, removeType } = useInspectionTypes();
getType(inspection.id); // "ROUTINE" or "FOLLOW_UP"
await setType(inspection.id, "FOLLOW_UP");
await removeType(inspection.id);

const { getGoals, saveGoals } = useGoals();
getGoals(inspection.id); // null if none are saved
await saveGoals(inspection.id, { [DE.labCondition]: 4 });

const { getComments, saveComments } = useComments();
getComments(inspection.id); // {} if none are saved
await saveComments(inspection.id, { toilets: "Two are broken" });

const { getReceipt, saveReceipt } = useReportReceipts();
getReceipt(inspection.id); // null if the head teacher hasn't received the report
await saveReceipt(inspection.id, { name: "Fatou Jallow", date: "2026-11-23" });

// Removes several inspections' comments or goals in one save
await removeComments([id1, id2]);
await removeGoals([id1, id2]);
```

You don't need to call `useInspectionTypes()` yourself to get the type: `useInspections()` already puts it on every inspection.
