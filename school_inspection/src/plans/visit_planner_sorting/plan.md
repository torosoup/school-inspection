# Visit Planner sorting: plan

The Visit Planner should show the schools that need an inspection most at the top. [visit_planner/plan.md](../visit_planner/plan.md) already says so: "Schools that need a visit most come first, based on: needs follow-up, never inspected, long since last inspection." Today the list is sorted by name, and each school gets a reason label instead.

## Problems today
- **The list is sorted by name,** so the inspector has to read every row to find the schools that need a visit.
- **"Routine due" means nothing.** There is no routine interval, so it only says "the last inspection was more than six months ago".
- **"Up to date" is a label for "inspected recently, nothing to follow up".** It only exists because every school must have a reason.

## Proposal: sort by need

| Order | Group | Sorted within the group by | Label |
| --- | --- | --- | --- |
| 1 | Unfinished: an inspection was started but not completed | oldest start first | Unfinished |
| 2 | Follow-up due: the last inspection set goals to check, and the deadline hasn't passed | nearest deadline first | Follow-up due (by 12 May) |
| 3 | Never inspected | name | Never inspected |
| 4 | Everyone else | longest since the last inspection first | none: the "Last inspection" column says it |

- "Routine due" and "Up to date" are removed. They become places in group 4: long ago comes first, recent comes last.
- A missed follow-up (goals, but the deadline has passed) is in group 4, with a grey "Follow-up missed" note, like in the Completed tab.
- The follow-up rule comes from `inspectionRules/followUp.js`, so the Visit Planner agrees with the Completed tab and the schedule window.

## To decide
- [ ] **Order of groups 2 and 3:** a follow-up has a deadline, but a never-inspected school has no data at all. Which comes first?
- [ ] **Planned visits:** a school with a visit already planned doesn't need planning. Move it to the bottom, or keep its place and show "Visit planned 3 Dec"?
- [ ] **The Reason column:** "Reason" fits less when most rows have no label. Rename it (for example "Needs"), or show the label next to the school name?
- [ ] **The Reason filter:** keep it with Unfinished / Follow-up due / Never inspected, or remove it now that the top of the list is what matters?

## Where to change the code
- `pages/visitPlanner/VisitPlanner.jsx`: `reasonFor` becomes a group number, a sort key within the group, and an optional label. Sort `schoolRows` by group, then by the key.
- `pages/visitPlanner/components/SchoolsPanel.jsx`: the Reason filter options and the column.
- `inspectionRules/followUp.js`: already has `hasGoalsToCheck`, `followUpDeadline` and `findPlannedFollowUp`. A "missed follow-up" check could be added here if the Completed tab and the Visit Planner both need it.

## Testing
- A school with an unfinished inspection is at the top.
- A school whose last inspection set goals is in group 2, and the one with the nearest deadline comes first.
- A school with goals whose deadline has passed is in group 4, with "Follow-up missed".
- A school inspected last week without goals is at the bottom.
- The Map tab shows the same schools as the list, with the same filter.
