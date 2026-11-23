# Analytics: plan

Problems and ideas for the analytics feature. The current inspection process is described in [core/plan.md](../core/plan.md).

## Requirments checklist
- [ ] A **dashboard** with relevant indicators calculated from the inspection
- [ ] At least one comparison: **over time, with other schools in the cluster, or against thresholds**
- [x] An **inspection report for head teacher approval** at the end of the inspection
- [ ] Charts made with an **external library**
- [ ] Dummy data where real data is missing, clearly labelled

## Problems analytics solves
- The head teacher mostly gets oral feedback, and only after the District Education Officer (DEO) approves the report. The report for the head teacher is part of the analytics requirement.
- The DEO, the inspector and the head teacher don't share information. We only partly address this, through the report for the head teacher.

## Screens

The inspector and head teacher look at both screens together on the inspector's tablet or computer, right after the inspection is submitted.

### Dashboard
- Indicators calculated from the inspection, for example:
  - pupils per teacher
  - pupils per classroom
  - pupils per toilet
  - textbooks per pupil
- Each indicator compared with the school's previous inspections, to show progress over time. Comparing with other schools in the cluster, or with thresholds, can be added later.
- Graphs and tables are made with an external chart library (to decide).
- Dummy data is used where real data is missing, to show the visualizations.
- Used to agree on the action points, which are recorded in core.

### Report and approval
- Opens straight after the inspection is finished, and later from **Report** in the Completed tab.
- Shows the answers, comments and goals, then the same analytics as the dashboard:
  - **Summary:** which areas are below the minimum standard, and whether a goal was set for them.
  - **Progress on last goals:** how many goals from the previous inspection were reached.
  - Essential facilities, condition over time (one chart per item) and the minimum standard.
- Head teachers don't use the app, so the inspector records that the head teacher received the report: name and date, saved in the dataStore (`report-receipts`).
- **Download PDF** gives the head teacher a copy, through the browser's "Save as PDF".
- The dashboard (Analytics in the menu) shows whether the latest report has been received, with a button to open it.
