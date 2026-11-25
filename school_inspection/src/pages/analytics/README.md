# Analytics

The results of one school's latest completed inspection, for the inspector and the head teacher to go through together. The same cards are used in the report for the head teacher.

## Files

| File | What it does |
| --- | --- |
| `Analytics.jsx` | The page. Picks the school, shows whether its latest report was received, and chooses the routine or follow-up layout. |
| `components/RoutineAnalytics.jsx` | The cards for a routine inspection. |
| `components/FollowUpAnalytics.jsx` | The cards for a follow-up. |
| `components/summary/SummaryCard.jsx` | Which areas are below the minimum standard. |
| `components/summary/NewGoalsCard.jsx` | The goals set at this inspection. |
| `components/summary/GoalsReachedCard.jsx` | How many of the last inspection's goals were reached, and which. |
| `components/essential/Essential.jsx` | Electricity, handwashing, clean water, toilets and anti-bullying policy: there or missing. |
| `components/overTime/OverTimeChart.jsx` | Condition over time, one line per area, against the minimum (Good). |
| `components/threshold/ThresholdChart.jsx` | Each area compared with our minimum standard. |

The charts are drawn with `recharts`. The cards use DHIS2's `Card`, `Tag` and icons.

## The page

- **School:** "Change school" picks the school. By default only schools with inspections are listed.
- **Report banner:** yellow until the head teacher has received the latest report, then green with who and when. Both have a button to open the report.
- **Layout:** if the latest inspection is a follow-up that checked goals, the page uses the follow-up layout. Otherwise it uses the routine layout.

| Routine layout | Follow-up layout |
| --- | --- |
| Below the minimum standard, and New goals | Goals reached, and New goals |
| Essential facilities | The last routine inspection: Essential facilities and the standards chart, since it's the latest full picture |
| Condition over time | Condition over time |
| Standards chart | |

## Our minimum standard

From `inspectionRules/standards.js`:
- a condition must be at least **Good** (3 on the 1–4 scale);
- at least **80%** of classrooms must be clean and secure;
- an area that isn't there, like no library or 0 toilets, doesn't meet it;
- the anti-bullying policy only has to be there.

## Comparisons

The case asks for at least one comparison: over time, with other schools, or against thresholds. We do two:
- **over time:** every completed inspection is a point in "Condition over time", so the chart shows the school's history;
- **against thresholds:** the standards chart and "Below the minimum standard".

## In the report

`RoutineAnalytics` and the follow-up cards are reused in the report for the head teacher (`components/InspectionReport.jsx`). There, "Condition over time" shows one chart per area instead of a picker (`allCharts`). On paper (`forPrint`), each chart is its own box, so the page breaks fall between them.
