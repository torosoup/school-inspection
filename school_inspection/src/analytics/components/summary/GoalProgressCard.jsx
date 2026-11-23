import React from 'react'
import { Card, colors, IconCheckmark16, IconCross16 } from '@dhis2/ui'
import { AREAS } from '../../../inspection/components/InspectionForm/areas'
import { longDate } from '../../../inspection/dates'
import { areaText, goalAsksForChange, goalReached } from '../../standards'
import classes from './Summary.module.css'

// How many of the goals from the previous inspection this inspection reached.
// previous is the school's completed inspection before this one, or undefined.
// previousGoals are the goals set at that inspection, or null.
export function GoalProgressCard({ inspection, previous, previousGoals }) {
    function renderContent() {
        if (!previous) {
            return <p className={classes.note}>This is the school's first inspection, so there are no earlier goals to check.</p>
        }
        if (!previousGoals) {
            return <p className={classes.note}>No goals were set at the inspection on {longDate(previous.date)}.</p>
        }

        const goals = AREAS.filter((area) => goalAsksForChange(area, previous.values, previousGoals))
        if (goals.length === 0) {
            return <p className={classes.note}>The goals from {longDate(previous.date)} didn't ask for any changes.</p>
        }

        const reached = goals.filter((area) => goalReached(area, previousGoals, inspection.values))
        return (
            <>
                <p className={`${classes.headline} ${reached.length === goals.length ? classes.good : ''}`}>
                    {reached.length} of {goals.length} goals from {longDate(previous.date)} reached
                </p>
                <ul className={classes.list}>
                    {goals.map((area) => (
                        <li key={area.id} className={classes.item}>
                            {reached.includes(area)
                                ? <IconCheckmark16 color={colors.green600} />
                                : <IconCross16 color={colors.red600} />}
                            <span>
                                <strong>{area.name}</strong> – goal: {areaText(area, previousGoals)} · now:{' '}
                                {areaText(area, inspection.values)}
                            </span>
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
                    <h2 className={classes.title}>Progress on last goals</h2>
                    {renderContent()}
                </div>
            </Card>
        </div>
    )
}
