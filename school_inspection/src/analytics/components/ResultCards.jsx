import React from 'react'
import { knownValues } from '../../api/inspections/helpers'
import { Essential } from './essential/Essential'
import { OverTimeCard } from './over_time/OverTimeChart'
import { ThresholdCard } from './threshold/ThresholdChart'
import { SummaryCard } from './summary/SummaryCard'
import { NewGoalsCard } from './summary/NewGoalsCard'
import classes from './ResultCards.module.css'

// All the analytics for one completed routine inspection. Used on the Analytics page and in the head teacher report.
// A routine inspection doesn't check earlier goals, so the top row is its own result and the goals it set.
// inspections are all inspections, for the history. getGoals is from useGoals.
// allCharts shows one over-time chart per item instead of the item picker. The report uses it.
// forPrint is for the report's paper copy.
export function ResultCards({ inspections, inspection, getGoals, allCharts = false, forPrint = false }) {
    return (
        <>
            <div className={classes.summaryRow}>
                <SummaryCard inspection={inspection} />
                <NewGoalsCard known={knownValues(inspections, inspection)} goals={getGoals(inspection.id)} />
            </div>
            <Essential inspection={inspection} />
            <OverTimeCard
                inspections={inspections}
                inspection={inspection}
                showAll={allCharts}
                forPrint={forPrint}
            />
            <ThresholdCard inspection={inspection} />
        </>
    )
}
