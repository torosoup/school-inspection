import React from 'react'
import { knownValues, latestRoutine } from '../../api/inspections/helpers'
import { longDate } from '../../inspection/dates'
import { Essential } from './essential/Essential'
import { OverTimeCard } from './over_time/OverTimeChart'
import { ThresholdCard } from './threshold/ThresholdChart'
import { GoalsReachedCard } from './summary/GoalsReachedCard'
import { NewGoalsCard } from './summary/NewGoalsCard'
import classes from './ResultCards.module.css'

// The analytics when the school's latest inspection is a follow-up (prototype P1):
// first the follow-up (its goals and the new goals), then the last routine inspection,
// which is the latest full picture of the school.
// inspection is the follow-up, previous the inspection whose goals it checked, checkedCount how many.
export function FollowUpResults({ inspections, inspection, previous, previousGoals, checkedCount, getGoals }) {
    const routine = latestRoutine(inspections, inspection)

    return (
        <>
            <div className={classes.section}>
                <h2 className={classes.sectionTitle}>Follow-up on {longDate(inspection.date)}</h2>
                <span className={classes.sectionNote}>
                    Checked the {checkedCount === 1 ? 'goal' : `${checkedCount} goals`} set at the inspection
                    on {longDate(previous.date)}
                </span>
            </div>
            <div className={classes.summaryRow}>
                <GoalsReachedCard inspection={inspection} previous={previous} previousGoals={previousGoals} />
                <NewGoalsCard known={knownValues(inspections, inspection)} goals={getGoals(inspection.id)} />
            </div>

            {routine && (
                <>
                    <div className={`${classes.section} ${classes.nextSection}`}>
                        <h2 className={classes.sectionTitle}>Routine inspection on {longDate(routine.date)}</h2>
                        <span className={classes.sectionNote}>
                            The latest full inspection. The {checkedCount === 1 ? 'area' : `${checkedCount} areas`}{' '}
                            checked in the follow-up may have changed since.
                        </span>
                    </div>
                    <Essential inspection={routine} />
                    <ThresholdCard inspection={routine} />
                </>
            )}
            {/* Every completed inspection is a point, so the follow-up adds a point for the areas it checked */}
            <OverTimeCard inspections={inspections} inspection={inspection} />
        </>
    )
}
