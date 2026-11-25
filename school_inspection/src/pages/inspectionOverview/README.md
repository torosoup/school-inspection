# Inspection Overview

The page the app opens on. It shows the inspector's work in three tabs: Upcoming, Unfinished and Completed. From here the inspector starts or continues an inspection, looks at earlier ones, opens the report for the head teacher, and plans a follow-up.

## Files

| File | What it does |
| --- | --- |
| `InspectionOverview.jsx` | The page. Splits the inspections into the three tabs by status, and deletes or clears answers. |
| `components/UpcomingTab.jsx` | Planned visits: overdue, today's, and the ones coming up. |
| `components/OverdueNotice.jsx` | The red "visits are overdue" notice, with the overdue visits behind a button. |
| `components/TodayVisits.jsx` | Today's visits, sorted by time. Up to 3 as cards, more as a table. |
| `components/StartModal.jsx` | Asks before starting a visit, with a note if it's overdue or planned for another day. |
| `components/UnfinishedTab.jsx` | Started inspections: how many areas are filled in, and a warning for drafts older than a week. |
| `components/CompletedTab.jsx` | One row per school: its newest inspection, the follow-up deadline, and whether the report was received. |
| `components/HistoryModal.jsx` | View in the Completed tab: all of a school's completed inspections, with Delete. |
| `components/InspectionList.jsx` | The list used by every tab: Type filter, paging, and tick boxes for Delete and Clear answers. |
| `components/InspectionListToolbar.jsx` | The bar above a list: the Type filter, or the actions when rows are ticked. |
| `components/DeleteInspectionsModal.jsx` | The "Permanently delete" warning, shared by the lists and the history window. |
| `components/DateAgo.jsx` | A date and how long ago it was, like "2026-05-14 (6 months ago)". |

## The tabs

| Tab | Shows | Sorted by | Actions |
| --- | --- | --- | --- |
| **Upcoming** | Planned visits (DHIS2 status `SCHEDULE` or `OVERDUE`) | soonest first | Start, Delete |
| **Unfinished** | Started inspections (`ACTIVE`) | newest first | Continue, Clear answers, Delete |
| **Completed** | One row per school, its newest completed inspection | newest first | View, Report, Plan follow-up |

Upcoming and Unfinished show a count in the tab, since they're work still to do.

**Upcoming** splits the visits by date, not by DHIS2's status, since DHIS2 doesn't always set `OVERDUE`:
- a visit whose date has passed is overdue, under the red notice;
- today's visits come next, as cards;
- the rest are under "Coming up".

**Completed** follows the follow-up rule (see "Routine vs. Follow-up" in the main README):
- if the newest inspection set goals, the row shows the time left to the six-month deadline. It's red in the last 30 days, and a notice at the top lists those schools;
- once the deadline has passed, the row says "No follow-up" in grey;
- "Plan follow-up" is only there while a follow-up is still possible and none is planned.

## Deleting and clearing

- **Delete** removes the inspection from DHIS2, and its comments, goals, report receipt and type from the dataStore. It always asks first, with the shared warning.
- **Clear answers** (Unfinished only) removes the answers, comments and goals, but keeps the inspection under Unfinished. DHIS2 doesn't let a started inspection become planned again.
- **In the history window**, Delete removes the inspection being shown. The window then shows the next one, and a DHIS2 alert at the bottom of the screen says what was deleted. It closes when no completed inspections are left.

## After Finish

When the inspector finishes an inspection and chooses Open report, the overview opens on the Completed tab with the report already open (`openReportFor`). Closing the report shows the new row.
