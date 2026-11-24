# To-Do list before delivery (delete when completed)

Deadline: 25 November 23:59. No git changes after that.

## To decide (recommendation in brackets)

- Warning modal when leaving the form with unsaved changes, from the menu or closing the browser (only if small; today only Cancel warns)
- Collapsible side menu (test at tablet width 768–1024 px first, only build it if the menu takes too much space)
- Accessibility (skip; not in the requirements)

## App

- Check the design on tablet and desktop
- Essential card: DHIS2 icon + text instead of pills
- Fix the boxes on the PDF
- Clean dev data in the database and make a JSON file to import, in the repo
- `yarn build` works (the app must be deployable to DHIS2)

## README.md (do last, so it matches the final app)

Keep it short: answer the hand-in questions, and link to the folder READMEs for details (api/ and pages/visitPlanner/ have one).

- Functionality: check the list against the final app
- Paper workflow: how the form follows the paper workflow, and which words we use instead of DHIS2 terms
- Analytics: say where we use dummy data (the map coordinates, anything else?)
- Christmas mode: why it fits the school inspection context, and how it uses DHIS2 resources (the case asks for both)
- How it is implemented: a sentence or two on the main design choices (optional)
- Missing functionality and known issues: compare with the checklists (src/plans/checklist.md). Required by the hand-in
- Running the app: instance URL only, no username or password (the technical guide says not to put credentials in docs)
- How to import the demo data from the JSON file
- Optional: a README for pages/inspectionForm/ (autosave on tab change, validation, the short follow-up form)

## My original notes

- Warning modal when navigating outside an active inspection form with unsaved changes
- Save automatically every time you nav tabs
- DO we need save on review? Remove it
- check design fro mutiple devices !!!
- accesibilty minim?
- clean dev data in databse and make a json file to import before exam
- fix boxes on pdf
- boxes/pills on essential card?
- collpasable sidemenu!!!
- README.md!!!!!!!! (the TODO notes in it):
  - Functionality: check the list against the final app
  - Compulsory requirements: how the form follows the paper workflow, and which words we use instead of DHIS2 terms
  - Analytics: say where we use dummy data, if anywhere
  - Christmas mode: why it fits the school inspection context, and how it uses DHIS2 resources (the case asks for both)
  - How it is implemented: a sentence or two on the main design choices (optional)
  - Missing functionality: compare with the minimum requirements (src/plans/checklist.md)
  - Running the app: how graders log in (instance URL and user)
- sort the Visit Planner by need, replaces "routine due" (school_inspection/src/plans/visit_planner_sorting/plan.md)
- cluster/district final desicion!!!
