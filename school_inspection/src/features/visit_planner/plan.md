# School visit planner: plan

Problems and ideas for the school visit planner. The current inspection process is described in [core/plan.md](../core/plan.md).

## Requirments checklist
- [ ] Shows the schools in the inspector's cluster, based on **parameters we can justify**
- [ ] The inspector can make an **inspection plan** with the school's location, date/time and type (Regular or Follow-up)
- [ ] The schools are shown on a **map or a landing page**
- [ ] The inspector can select any school and see **data from the previous inspection**

## Problems the planner solves
- Nobody uses the data to see the bigger picture, like which schools are behind or overdue.
- Nothing happens between visits, since the inspector's work ends on the day of the inspection. The planner and action points make follow-up easier, but no feature fixes this fully.

## Screens

### School overview
- Shows the schools in the inspector's cluster (the schools under the same parent org unit), as a map or a list (to decide).
- Schools that need a visit most come first, based on:
  - **Needs follow-up:** inspected in the last 6 months, with action points to check
  - **Never inspected:** no inspection recorded
  - **Long since last inspection:** sorted by the date of the last inspection
- Select any school and see data from its previous inspection.

### Plan inspection
- Pick a school, the date and time, and the inspection type: Regular or Follow-up.
- Shows the school's location (its place in the org unit hierarchy, or on the map).
- If the school was inspected in the last 6 months, the app suggests follow-up.
