# Inspection types

Our app needs to tell routine inspections and follow-up inspections apart, but the inspections in DHIS2 don't have a type. To solve this, we made our own list of follow-up inspections and store it in the dataStore.

The inspections themselves are not changed. The app finds an inspection's type by looking up its ID in our list:

- **ID is on the list:** the inspection is a follow-up.
- **ID is not on the list:** the inspection is routine.

## Our list

We wrote the first version of the list by hand in `defaultInspectionTypes.json`. It has 9 follow-ups, and two of them are shown here:

```json
{
  "version": 1,
  "types": {
    "a25Q2Alb002": "FOLLOW_UP",
    "a25Q3Alb003": "FOLLOW_UP"
  }
}
```

In `types`, each key is an inspection ID and each value is the type.

## How the list gets into DHIS2

The app saves the list to the dataStore as `school-inspection/inspection-types`:

1. When a page calls `useInspectionTypes()`, the app asks DHIS2 for the list.
2. If the list doesn't exist yet, DHIS2 answers with a 404, and the app creates it from `defaultInspectionTypes.json`.
3. After that, the app finds the list in DHIS2 and doesn't create it again.

While the list is missing from DHIS2, the app uses the JSON file instead, so looking up a type still works.

## Using it in a page

No page uses this yet, but it will look like this:

```jsx
const { getType, loading } = useInspectionTypes();

const type = getType(inspectionId); // "ROUTINE" or "FOLLOW_UP"
const label = INSPECTION_TYPE_LABELS[type]; // "Routine" or "Follow-up"
```

Use the code (`type`) in your logic, and show the label to users.

## Setting a type

`setType()` adds an inspection to the list, or changes its type:

```jsx
const { setType, saving, saveError } = useInspectionTypes();

await setType(inspectionId, "FOLLOW_UP");
```

When a new inspection is planned, the app:

1. Creates the inspection in DHIS2 with `useCreateInspection()`, which gives back its ID.
2. Saves its type with `setType()`.
3. Shows an error if `saveError` is set. Otherwise, the inspection would count as routine without anyone noticing.

## Limitations

- **Two people saving at once:** a normal save replaces the whole list, so one person's change can be lost. Fetching the latest list just before saving makes this much less likely.
- **Partial updates:** these can't add new entries. We tried `?path=types.<id>` on our instance (2.42.6), and DHIS2 answered `200 OK` without adding the entry.
- **Instance resets:** if a reset wipes the dataStore, only the types in `defaultInspectionTypes.json` come back. Types added from the app would be lost.
