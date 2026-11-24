# Visit Planner

The Visit Planner helps the inspector find the schools that need a visit, and plan one. It shows the schools in the district (our cluster, see the main README), as a list or on a map. Selecting a school shows its inspections.

## Files

| File | What it does |
| --- | --- |
| `VisitPlanner.jsx` | The page. Loads schools, inspections and goals, gives each school a group and a reason, and sorts the list. |
| `components/SchoolsPanel.jsx` | Left column: the list and the map, with the Reason filter and the "Only schools with the inspection program" checkbox. |
| `components/SchoolMap.jsx` | The map, drawn with `@dhis2/maps-gl`. Gets the same filtered schools as the list. |
| `components/InspectionsPanel.jsx` | Right column: the selected school's inspections, with View to open a report. |

The data comes from the hooks in `api/` (`useSchools`, `useInspections`, `useGoals`). The follow-up rule comes from `inspectionRules/followUp.js`, so the planner agrees with the Completed tab and the schedule window.

## The order of the list

The planner is for catching schools that need an inspection and planning one. So the schools that need a visit most are at the top, and schools that are already taken care of are at the bottom.

Each school goes into a group. The list shows group 0 first, then group 1, and so on.

| Group | Which schools | Why here | Inside the group | Reason column |
| --- | --- | --- | --- | --- |
| 0 | **Overdue**: a visit was planned, but the date has passed | We promised a visit that didn't happen | oldest planned date first | Overdue (planned Tue 17 Nov) |
| 1 | **Never inspected**: has the inspection program, but no completed inspection | We know nothing about the school | by name | Never inspected |
| 2 | **Unfinished**: an inspection was started but not completed | Work is half done | oldest first | Unfinished |
| 3 | **Follow-up due**: the last inspection set goals, and the six months haven't passed | The goals must be checked before the deadline | nearest deadline first | Follow-up due (by Tue 12 May) |
| 4 | **Everyone else** | Nothing urgent | longest since the last inspection first | –, or grey "Follow-up missed" |
| 5 | **Visit planned**: a visit is planned and not overdue | Already taken care of | soonest visit first | Visit planned (Thu 3 Dec) |
| 6 | **No inspection program** | Can't be inspected. Only shown when the checkbox is unticked | by name | grey "No inspection program" |

## How the code works

`needFor` in `VisitPlanner.jsx` asks the questions in the order below and stops at the first one that's true:

1. Not in the inspection program? → group 6
2. A planned visit with a date in the past? → group 0
3. A planned visit, and no unfinished inspection? → group 5
4. No completed inspection? → group 1
5. An unfinished inspection? → group 2
6. Goals to check, and the deadline hasn't passed? → group 3
7. Otherwise → group 4

A planned visit is an inspection with the status `SCHEDULE` or `OVERDUE`. An unfinished one has the status `ACTIVE`.

`needFor` returns four things:

```js
{
  group: 3,                                    // the group in the table above
  sortKey: "2027-05-12",                       // the order inside the group
  reason: "Follow-up due",                     // what the Reason filter compares with
  reasonText: "Follow-up due (by Wed 12 May)", // what the Reason column shows
}
```

- **`reason` and `reasonText`:** the column shows a date, but the filter needs the same word for the whole group. The filter compares with what the column says, so a never-inspected school with a draft shows under "Unfinished".
- **`sortKey`:** a date like `"2026-11-17"`, or the school's name. Dates in this format sort the same way as text, so one `localeCompare` works for every group.

The list is then sorted by group, and by `sortKey` inside a group:

```js
schoolRows.sort((a, b) => a.group - b.group || a.sortKey.localeCompare(b.sortKey));
```

When two schools are in the same group, `a.group - b.group` is 0, so `||` moves on to compare the sort keys.

The Map tab uses the same filtered schools as the list. The map has no order, so sorting only changes the list.
