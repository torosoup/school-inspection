# Demo data

Example inspections for showing the app on **Tuesday 1 December 2026**. "Today", "overdue" and the follow-up deadlines are set around that day. The course's 2025 inspections stay as older history.

| School | What it shows on 1 Dec |
| --- | --- |
| Atta Awun Islamic LBS | A visit planned for 26 Nov is overdue |
| Campama LBS (Banjul) | Never inspected |
| Wesley LBS (Banjul) | An inspection started on 20 Nov, not finished |
| Albion LBS | Follow-up due by 16 Dec: the inspection on 16 Jun set goals |
| St. Mary's LBS (Banjul) | Longest since the last inspection (14 Oct 2025) |
| Methodist LBS (Banjul) | Follow-up missed: goals on 21 Apr, deadline 21 Oct |
| Bethel LBS | Visits planned today at 10:00 and on 15 Dec. A follow-up on 2 Jun with some goals reached, and a report received on 6 Oct |

## Files

- `demo-events.json`: the 12 inspections (DHIS2 events). Every id starts with `demo`.
- `demo-datastore.json`: the four lists the app keeps in the dataStore, namespace `school-inspection`: `inspection-types`, `goals`, `comments` and `report-receipts`. Each list replaces the whole list in DHIS2, so it also has the course's nine 2025 follow-ups.

## How to import

1. **Program:** Campama LBS, Wesley LBS, St. Mary's LBS and Methodist LBS (all Banjul) must have the School Inspection program. Maintenance → Program → School Inspection → Access → organisation units.
2. **Inspections:** Import/Export app → Tracker import → choose `demo-events.json` (JSON). Import mode: Commit, strategy: Create and update.
3. **dataStore:** Data Store Manager app → namespace `school-inspection`. For each of the four keys, replace the value with the matching part of `demo-datastore.json` (everything inside `"goals": { ... }`, and so on). Create the key if it doesn't exist.
4. Reload the app.
