# Analytics: plan

Problems and ideas for the analytics feature. The current inspection process is described in [core/plan.md](../core/plan.md).

## Requirments checklist
- [ ] A **dashboard** with relevant indicators calculated from the inspection
- [ ] At least one comparison: **over time, with other schools in the cluster, or against thresholds**
- [ ] An **inspection report for head teacher approval** at the end of the inspection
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
- Summary of the results and the action points agreed with the head teacher.
- The head teacher approves the report before the inspector leaves.
