# Core app: plan

What the inspection process looks like today, what goes wrong, and which screens the app needs.

## How inspections work today

![inspection process as is bpmn](bpmn/inspection-process-as-is.png)

## Problems core should solve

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

### Gaps in Data (to be researched more)
We do not change metadata. The app adapts to the data as it is.

| Missing | Why it matters | Solution in the app | ⭐ Decision |
|---|---|---|---|
| **Inspection type** (routine or follow-up) | Needed to tell the two types apart | Derived from data, or chosen by the inspector | ⭐ How we distinguish them (the assignment leaves this to us): (A) completed inspection within 6 months, (B) same, but only if it has action points, or (C) the inspector chooses, with the app suggesting |
| **Action points** | The follow-up builds on them | Goals linked to form fields (e.g. "Computer lab: Good"), so the follow-up can show "Goal met / not met" automatically | ⭐ Where they are stored (dataStore for structured goals, event notes for free text only) and when they are recorded (before or after the head teacher approves the report) |
| **No cluster level?** | Too many for one inspector's overview | Search, filters and prioritisation in the planner | ⭐ What the inspector's "cluster" is: a district, schools with the program, or the inspector's own list |
| **Program not assigned to all schools** | Only 3 schools have the program (Albion LBS, Atta Awun Islamic LBS, Bethel LBS, all in Banjul). Submitting fails with 409 for other schools.| Only the 3 schools can be inspected | How the app handles other schools: (A) hide them entirely, (B) show them for overview (e.g. in the planner) but marked as not set up for inspections, or (C) something else the group suggests |
| **No exam results** | Cannot prioritise schools by performance | Use other planner parameters | ⭐ Which prioritisation parameters (e.g. time since last inspection, unmet goals, missing census data) |
| **Planned inspections** | The planner needs to store plans | Events with status SCHEDULE, or the dataStore | |
| **Administration** | Mentioned in the case as an example of what a routine inspection covers ("such as"), not a requirement. Neither the program nor the census has fields for it | Open | Whether and how we cover administration: (A) leave it out and note it as out of scope, (B) cover it informally, e.g. as comments on action points, or (C) something else the group suggests |
| **Resources** (books, desks, teachers) | Mentioned in the case as an example ("such as"), not a requirement. The program has no fields for them | Open | Whether and how we cover resources: (A) leave them out, (B) show census figures read-only (e.g. learners per teacher), or (C) something else the group suggests |
| **Schools without coordinates** | None of the 3 inspectable schools have coordinates, and some other schools lack them too. The planner requirement accepts a map or a landing page | Open | How we show schools: (A) landing page only, no map, (B) a map for schools that have coordinates, with the rest listed beside it, (C) place schools without coordinates approximately, e.g. at their district, clearly marked, or (D) something else the group suggests |
| **Dirty or missing data** | Values out of range, unknown fields, missing values, missing census data | Handled gracefully: empty states and warnings; new input is validated | |

### Other decisions

#### ⭐ Group decisions
- [ ] **Analytics indicators and comparisons:** over time, against the other inspected schools (only 3), against district census figures, or against thresholds
- [ ] **The DEO's role in the to-be:** views the data, or still approves (without blocking feedback)
- [ ] **Surprise feature:** yes or no

#### Smaller decisions
- [ ] **Drafts:** saved in DHIS2 as unfinished inspections (status ACTIVE, as in existing data) or only on the tablet
Map- [ ] **Review comparisons:** previous inspection, census data, or both; which census year to use (2024 not yet checked)
- [ ] **What counts as a significant change** in the review (e.g. more than ±20%)
- [ ] **Connectivity:** how far we go (drafts and retry) without implementing offline support
- [ ] **Threshold values** for analytics, e.g. what counts as too many learners per toilet
- [ ] **Chart library** (e.g. Recharts or Highcharts)
- [ ] **Test and dummy data:** how much, which schools, and how it is labelled; follow-ups need inspections with action points (only 3 schools and 4 inspections exist today)
- [ ] **Devices:** tablet as default (Android 1280×800), desktop as secondary, mobile out of scope. For now we only build for landscape (1280×800); portrait still needs its own layout
- [ ] **Terminology:** e.g. "Routine" or "Regular", "Goals" or "Action points", "To do" / "Completed"; keep a short word list
- [ ] **Work division and Git workflow:** who does what, branches and pull requests

#### Decided
- [x] **Form layout:** a table with one row per item (Present, Condition, Comments)
- [x] **Form built from metadata or hard-coded:** hybrid. A mapping in the code defines each row's display name and which DHIS2 fields belong to it (present, condition, count). Field types and option sets (the 1–4 scale) are read from the API
- [x] **Report approval:** head teachers don't use the app, so the inspector records in the report that the head teacher received it. The name and date are saved in the dataStore (`report-receipts`). The head teacher gets a copy with **Download PDF**

## Constraints
- Must work on tablets and desktops. Inspectors don't have work phones.
- Connectivity is unreliable, but offline work is not one of our chosen requirements, so the app needs a connection.
- Must be built on DHIS2, the national education system.

## Requirements checklist
- [ ] The inspector can carry out a **routine inspection** (administration, infrastructure, resources)
- [ ] The inspector can carry out a **follow-up inspection** of a school inspected within the last six months
- [ ] The follow-up builds on the **observations and recommendations** from the previous inspection
- [ ] It's clear how the two inspection types are distinguished or connected, and the choice is justified
- [ ] Data is entered in a form linked to the **School Inspection event program** in DHIS2
- [ ] The form has **basic validation** and gives feedback on wrong or unexpected input
- [ ] The user can **review all data** before submitting
- [ ] The user can **assess data quality**, for example by comparing with previous data and trends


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

## Validation rules
- Validation rules we can derive
- Ask for condition only when the answer is Yes. Hide “Library condition” if “Library available” is No.
- Clean and secure classrooms can’t exceed the total number of classrooms.
- Classroom counts must be whole numbers and not negative. The fields are NUMBER type, which DHIS2 allows to be decimals or negative, so your app has to check this.
- Warn on big changes from the last inspection, for example 12 toilets last time and 3 now.

### Screens

All screens in the order they are used. Each one says which feature it belongs to: core, [visit planner](../visit_planner/plan.md) or [analytics](../inspection_analytics/plan.md).

**Order:** Home → School overview → Plan inspection → Inspection form → Review and submit → Dashboard → Action points → Report and approval

**Why this order:**
- Before the visit, the planner shows which schools need an inspection and what happened last time, so the inspector arrives prepared.
- At the school, the form and review come first, so the dashboard only shows data that has been checked and submitted.
- The dashboard comes before the action points, so the inspector and head teacher use the results to agree on what to improve.
- The report comes last, so it includes both the results and the action points, like the report did in the paper workflow.
- The head teacher approves the report before the inspector leaves, so the school gets feedback on the day instead of waiting for it.

**In the app:** the goals (action points) are set in the form's Goals tab before the inspection is finished. Finishing leads straight to the report, which shows the answers, the goals and the analytics together. So the dashboard comes after the goals, not before them as in the BPMN.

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
- After sending: a success message that leads on to the report, or a pop-up saying what went wrong, with the option to try again

#### 5. Dashboard (analytics)
- Inspector and head teacher go through the results together
- Indicators calculated from the inspection, compared over time

#### 6. Action points (core)
- Filled in after going through the dashboard with the head teacher
- Stored per school, shown in the form at the next follow-up

#### 7. Report and approval (analytics)
- The answers, comments and goals, then the analytics: summary, progress on last goals, essential facilities, condition over time and the minimum standard
- Opens straight after finishing the inspection, and later from **Report** in the Completed tab
- The inspector records that the head teacher received it: name and date, saved in the dataStore
- **Download PDF** gives the head teacher a copy

## Parked

Ideas we've thought through but aren't building now.

### Cancel and reschedule an inspection

**The need:** an inspector starts an inspection by mistake, or the visit can't go ahead. The inspection should go back to Upcoming as a planned visit, so it can be started again later or on a new date.

**Why it isn't simple:** DHIS2 never lets a started event (`ACTIVE`) become a planned visit (`SCHEDULE`) again (error E1316), and a planned visit can't have answers (E1315). See "Rules DHIS2 checks when saving events" in [api/README.md](../../api/README.md).

**For now:** "Clear answers" on the Unfinished tab removes the answers, comments and goals, but the inspection stays under Unfinished.

**How it could work:**
1. The inspector ticks the inspection, picks **Cancel and reschedule** and chooses a new date. The old date is suggested.
2. The app creates a **new** planned visit (`SCHEDULE`, no answers) for the same school on that date.
3. Only when that works does it delete the started inspection, along with its comments and goals. Creating first means nothing is lost if the create fails.
4. A warning popup first, as for Delete: the started inspection is removed for good.

**Open questions:**
- **Follow-ups turn into routine inspections.** The new visit gets a new ID, and the type list in the dataStore is keyed by ID. The app can't add to that list yet, see [inspectionTypes.md](../../api/inspections/types/inspectionTypes.md). This needs solving first.
- Should the comments and goals be moved to the new visit, or removed?
- Does the visit planner need to know the visit was rescheduled?
