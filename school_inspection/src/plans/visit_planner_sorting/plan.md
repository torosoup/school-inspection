# Visit Planner sorting: plan

**Done.** How it works now is in [pages/visitPlanner/README.md](../../pages/visitPlanner/README.md).

The Visit Planner should show the schools that need an inspection most at the top. [visit_planner/plan.md](../visit_planner/plan.md) already said so: "Schools that need a visit most come first, based on: needs follow-up, never inspected, long since last inspection." Before this, the list was sorted by name.

## The order we chose

| Order | Group | Sorted within the group by |
| --- | --- | --- |
| 0 | Overdue: a planned visit whose date has passed | oldest planned date first |
| 1 | Never inspected (with the inspection program) | name |
| 2 | Unfinished | oldest first |
| 3 | Follow-up due | nearest deadline first |
| 4 | Everyone else (grey "Follow-up missed" if the deadline passed) | longest since the last inspection first |
| 5 | Visit planned | soonest visit first |
| 6 | No inspection program | name |

We tried the order in a prototype with example schools before building it.

## Decided

- [x] **Never inspected or follow-up first?** Never inspected, right after overdue. A school without any inspection is the biggest gap in our data.
- [x] **Overdue visits:** first of all. We promised a visit that didn't happen.
- [x] **Planned visits:** to the bottom. The planner is for catching and planning new inspections, and a planned school is taken care of. An unfinished inspection keeps the school in Unfinished, even with a visit planned.
- [x] **Schools without the inspection program:** last, with grey "No inspection program", not "Never inspected". They can't be inspected.
- [x] **The Reason column:** kept, with "–" when there's no reason.
- [x] **The Reason filter:** kept, with Overdue, Never inspected, Unfinished, Follow-up due and Visit planned.

## Also changed

- The selected school's inspections are sorted newest first, and a planned visit whose date has passed shows a red "Overdue".
- The cursor is a pointer over the school pins on the map.
