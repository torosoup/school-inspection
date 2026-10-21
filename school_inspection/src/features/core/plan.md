# Plan for Core app functionality and screens needed

## Current Workflow and Problems

![inspection process as is bpmn](inspection-process-as-is.png)

### Problems

## Screens (Claude suggestions, needs checking)

### School Page
The last inspection summary, agreed action points, and a “Start inspection” button.

### Choosing inspection type
Routine or follow-up. If the school was inspected within the last 6 months, the app suggests a follow-up.

### Inspection form
Sections that match the paper form (administration, infrastructure, resources and so on). The follow-up version shows last time’s recommendations at the top of each section.

### Validation
Hard errors for wrong input, like negative numbers or text in number fields. Soft warnings for unlikely values, such as “3 toilets? Last inspection recorded 12.”

### Review and compare
New, previous and census values side by side, with % change and flagged warnings. You can jump back to edit from here.

### Submit and confirmation
clear success message, or a clear explanation if it failed.