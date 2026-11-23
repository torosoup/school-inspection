import React from 'react'
import { previousCompleted } from '../../api/inspections'
import { Essential } from './essential/Essential'
import { OverTimeCard } from './over_time/OverTimeChart'
import { ThresholdCard } from './threshold/ThresholdChart'
import { SummaryCard } from './summary/SummaryCard'
import { GoalProgressCard } from './summary/GoalProgressCard'
import classes from './ResultCards.module.css'

// All the analytics for one completed inspection. Used on the Analytics page and in the head teacher report.
// inspections are all inspections, for the history. getGoals is from useGoals.
// allCharts shows one over-time chart per item instead of the item picker. The report uses it.
// forPrint is for the report's paper copy.
export function ResultCards({ inspections, inspection, getGoals, allCharts = false, forPrint = false }) {
    const previous = previousCompleted(inspections, inspection)

    return (
        <>
            <div className={classes.summaryRow}>
                <SummaryCard inspection={inspection} goals={getGoals(inspection.id)} />
                <GoalProgressCard
                    inspection={inspection}
                    previous={previous}
                    previousGoals={previous ? getGoals(previous.id) : null}
                />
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
