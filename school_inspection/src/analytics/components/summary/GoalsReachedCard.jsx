import React from 'react'
import { Card, colors, IconCheckmark16, IconCross16 } from '@dhis2/ui'
import { longDate } from '../../../inspection/dates'
import { areasWithGoals, goalReached } from '../../standards'
import classes from './Summary.module.css'

// How many of the goals from the inspection before this one were reached, and which, kept short (prototype Q2).
// Used on the Analytics page and in the report, for routine inspections and follow-ups alike.
// previous is the school's completed inspection before this one, or undefined.
// previousGoals are the goals set at that inspection, or null.
export function GoalsReachedCard({ inspection, previous, previousGoals }) {
    function renderContent() {
        if (!previous) {
            return <p className={classes.note}>This is the school's first inspection, so there are no earlier goals to check.</p>
        }
        if (!previousGoals) {
            return <p className={classes.note}>No goals were set at the inspection on {longDate(previous.date)}.</p>
        }

        const areas = areasWithGoals(previous.values, previousGoals)
        if (areas.length === 0) {
            return <p className={classes.note}>The goals from {longDate(previous.date)} didn't ask for any changes.</p>
        }

        const reachedCount = areas.filter((area) => goalReached(area, previousGoals, inspection.values)).length
        return (
            <>
                <p className={classes.bigNumber}>
                    {reachedCount} <span className={classes.ofTotal}>of {areas.length}</span>
                </p>
                <p className={classes.note}>Goals from {longDate(previous.date)}</p>
                <ul className={classes.list}>
                    {areas.map((area) => (
                        <li key={area.id} className={classes.item}>
                            {goalReached(area, previousGoals, inspection.values) ? (
                                <IconCheckmark16 color={colors.green600} />
                            ) : (
                                <IconCross16 color={colors.red600} />
                            )}
                            {area.name}
                        </li>
                    ))}
                </ul>
            </>
        )
    }

    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.calmTitle}>Goals reached</h2>
                    {renderContent()}
                </div>
            </Card>
        </div>
    )
}
