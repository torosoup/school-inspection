import React from 'react'
import { Card } from '@dhis2/ui'
import { AREAS } from '../../../inspection/components/InspectionForm/areas'
import { areaText, meetsStandard } from '../../standards'
import classes from './Summary.module.css'

// Which areas are below the minimum standard, and whether a goal was set to reach it.
// goals are the goals set at this inspection, or null
export function SummaryCard({ inspection, goals }) {
    const values = inspection.values
    const answered = AREAS.filter((area) => meetsStandard(area, values) !== null)
    const below = AREAS.filter((area) => meetsStandard(area, values) === false)

    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.title}>Summary</h2>
                    {below.length === 0 ? (
                        <p className={`${classes.headline} ${classes.good}`}>
                            All {answered.length} answered areas meet the minimum standard
                        </p>
                    ) : (
                        <>
                            <p className={classes.headline}>
                                {below.length} of {AREAS.length} areas are below the minimum standard
                            </p>
                            <ul className={classes.list}>
                                {below.map((area) => (
                                    <li key={area.id}>
                                        {area.name}: {areaText(area, values)} ·{' '}
                                        {goals && meetsStandard(area, goals) ? (
                                            `goal ${areaText(area, goals)}`
                                        ) : (
                                            <span className={classes.missing}>no goal to reach the standard</span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </Card>
        </div>
    )
}
