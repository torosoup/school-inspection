# Core app: plan

What the inspection process looks like today, what goes wrong, and which screens the app needs.

## How inspections work today

![inspection process as is bpmn](bpmn/inspection-process-as-is.png)

## Problems core solves

**In short:** 
- Every inspection starts from scratch
- Nobody checks what was agreed last time
- The data on paper is hard to use.

### Follow-up (the main problem)
- Inspectors often skip reading old reports.
- Action points (the improvements agreed with the school) get lost, so nobody checks them next time.
- The next visit is sometimes by a new inspector who knows nothing about the last one.

### Data
- There is no standard form. Each inspector records things their own way.
- Paper and Excel lead to mistakes and missing information.
- Paper records get copied by hand (form, report, printout) and get lost.
- Nobody compares what inspectors see with the official school data already in DHIS2.

## Constraints
- Must work on tablets and desktops. Inspectors don't have work phones.
- Connectivity is unreliable, but offline work is not one of our chosen requirements, so the app needs a connection.
- Must be built on DHIS2, the national education system.

## Proposed solution

![inspection process to be bpmn](bpmn/inspection-process-to-be.png)

**In short:**
- The inspector plans visits in the school visit planner, does the inspection in core, and goes through the results with the head teacher in inspection analytics.
- Everything is saved in DHIS2, so the next visit starts from the last one.

### How core solves the problems
- Each visit builds on the last one. In a follow-up, the form shows last time's action points in each section.
- Action points are recorded in the app and stored per school, so they don't get lost, even if a new inspector takes over.
- Every inspector fills in the same standard form on a tablet while they inspect, instead of on paper.
- Before submitting, the inspector compares the new values with the previous inspection and the official DHIS2 data, and can go back to fix mistakes.

### Screens

All screens in the order they are used. Each one says which feature it belongs to: core, [visit planner](../visit_planner/plan.md) or [analytics](../inspection_analytics/plan.md).

**Order:** Home → School overview → Plan inspection → Inspection form → Review and submit → Dashboard → Action points → Report and approval

**Why this order:**
- Before the visit, the planner shows which schools need an inspection and what happened last time, so the inspector arrives prepared.
- At the school, the form and review come first, so the dashboard only shows data that has been checked and submitted.
- The dashboard comes before the action points, so the inspector and head teacher use the results to agree on what to improve.
- The report comes last, so it includes both the results and the action points, like the report did in the paper workflow.
- The head teacher approves the report before the inspector leaves, so the school gets feedback on the day instead of waiting for it.

#### 0. Home (core)
- Where the app opens. Navigation only, so it's not in the BPMN
- Upcoming planned inspections, each with a **Start** button that opens the inspection form
- Unfinished inspections to continue
- Links to the visit planner and the analytics dashboard

#### 1. School overview (visit planner)
- Schools in the inspector's cluster, sorted by which need a visit most
- Select any school and see data from its previous inspection

#### 2. Plan inspection (visit planner)
- Pick school, date and time, and type: Regular or Follow-up
- Shows the school's location
- Suggests follow-up if the school was inspected in the last 6 months

#### 3. Inspection form (core)
- Opens from a planned inspection
- Sections match the paper form (administration, infrastructure, resources, …)
- Follow-up: last time's action points at the top of each section
- Checks input as you type:
  - **Errors** for wrong input, like negative numbers or text in number fields
  - **Warnings** for unlikely values, like "3 toilets? Last inspection recorded 12."

#### 4. Review and submit (core)
- New, previous and official DHIS2 values side by side
- % change and warnings
- Jump back to edit
- **Submit** button at the bottom
- Pop-up to confirm before sending: "Submit inspection? You can't edit it afterwards."
- After sending: a success message that leads on to the dashboard, or a pop-up saying what went wrong, with the option to try again

#### 5. Dashboard (analytics)
- Inspector and head teacher go through the results together
- Indicators calculated from the inspection, compared over time

#### 6. Action points (core)
- Filled in after going through the dashboard with the head teacher
- Stored per school, shown in the form at the next follow-up

#### 7. Report and approval (analytics)
- Summary of the results and the action points
- Head teacher approves it before the inspector leaves
