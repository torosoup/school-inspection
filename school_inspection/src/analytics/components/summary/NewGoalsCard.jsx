import React from 'react'
import { Card } from '@dhis2/ui'
import { areasWithGoals, areaText } from '../../standards'
import classes from './Summary.module.css'

// The goals set at this inspection, kept short: how many, and each area with its goal (prototype Q2).
// known are the newest known answers for every area (see knownValues), goals are this inspection's goals or null.
export function NewGoalsCard({ known, goals }) {
    const areas = areasWithGoals(known, goals)

    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.calmTitle}>New goals</h2>
                    <p className={classes.bigNumber}>{areas.length}</p>
                    {areas.length === 0 ? (
                        <p className={classes.note}>No new goals were set.</p>
                    ) : (
                        <ul className={classes.list}>
                            {areas.map((area) => (
                                <li key={area.id} className={classes.goalRow}>
                                    <span>{area.name}</span>
                                    <span className={classes.goalValue}>{areaText(area, goals)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </Card>
        </div>
    )
}
