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
- Connectivity is unreliable. The MVP needs a connection. Keeping core working when the connection drops is an [additional goal](#additional-goals).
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

**Order:** Home → School overview → Plan inspection → Inspection form → Review and compare → Submit → Dashboard and report → Action points

#### 0. Home (core)
- Where the app opens. Navigation only, so it's not in the BPMN
- Upcoming planned inspections, each with a **Start** button that opens the inspection form
- Unfinished inspections to continue
- Links to the visit planner and the analytics dashboard

#### 1. School overview (visit planner)
- Select any school and see data from its previous inspection

#### 2. Plan inspection (visit planner)
- Pick school, date and time, and type: Regular or Follow-up
- Suggests follow-up if the school was inspected in the last 6 months

#### 3. Inspection form (core)
- Opens from a planned inspection
- Sections match the paper form (administration, infrastructure, resources, …)
- Follow-up: last time's action points at the top of each section
- Checks input as you type:
  - **Errors** for wrong input, like negative numbers or text in number fields
  - **Warnings** for unlikely values, like "3 toilets? Last inspection recorded 12."

#### 4. Review and compare (core)
- New, previous and official DHIS2 values side by side
- % change and warnings
- Jump back to edit

#### 5. Submit and confirmation (core)
- Clear success message, or what went wrong if it failed

#### 6. Dashboard and report (analytics)
- Inspector and head teacher go through the results together
- Head teacher approves the inspection report

#### 7. Action points (core)
- Filled in after going through the results with the head teacher
- Stored per school, shown in the form at the next follow-up

## Additional goals

Not part of the MVP, but something we can consider to add once the MVP works.

### Robust to connection loss
**Goal:** if the connection drops during an inspection, core keeps working and nothing entered is lost. This is not full offline support: the app is opened and the inspection is started with a connection, before travel. The visit planner and analytics still need a connection.

**What it changes:**
- Home: shows online status and inspections waiting to be sent. "Start" loads what the inspection needs before travel.
- Inspection form: saves on the device as you type.
- Submit and action points: if offline, they're kept and sent automatically when the connection is back, with a clear "waiting to send" or "sent" status.

**Technical notes:**
- `@dhis2/app-runtime` already has `useOnlineStatus` (online indicator) and `CacheableSection` / `useCacheableSection` (keeps loaded data available offline).
- `CacheableSection` needs `pwa: { enabled: true }` in [d2.config.js](../../../d2.config.js).
- app-runtime doesn't queue writes, so drafts and unsent submissions are kept on the device (IndexedDB or localStorage) and sent on reconnect.
