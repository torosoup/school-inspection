import React from 'react'
import { Card, colors, IconCross16 } from '@dhis2/ui'
import { AREAS, hasData } from '../../../inspection/components/InspectionForm/areas'
import { areaText, meetsStandard } from '../../standards'
import classes from './Summary.module.css'

// Which areas are below the minimum standard, and the goal set for each of them.
// Areas without an answer are counted on their own, so an unfinished inspection doesn't look fine.
// goals are the goals set at this inspection, or null
export function SummaryCard({ inspection, goals }) {
    const values = inspection.values
    const answered = AREAS.filter((area) => meetsStandard(area, values) !== null)
    const below = AREAS.filter((area) => meetsStandard(area, values) === false)
    const notAnswered = AREAS.length - answered.length

    function renderHeadline() {
        if (answered.length === 0) {
            return <p className={classes.headline}>No areas were answered</p>
        }
        if (below.length === 0) {
            return (
                <p className={`${classes.headline} ${classes.good}`}>
                    {answered.length === AREAS.length
                        ? `All ${AREAS.length} areas meet the minimum standard`
                        : `All ${answered.length} answered areas meet the minimum standard`}
                </p>
            )
        }
        return (
            <p className={classes.headline}>
                {below.length === 1
                    ? '1 area is below the minimum standard'
                    : `${below.length} areas are below the minimum standard`}
            </p>
        )
    }

    // The goal for an area, or "no goal set" when there is none
    function goalText(area) {
        if (!goals || !hasData(area, goals)) {
            return <span className={classes.missing}>no goal set</span>
        }
        return `goal: ${areaText(area, goals)}`
    }

    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.title}>Summary</h2>
                    {renderHeadline()}
                    {below.length > 0 && (
                        <ul className={classes.list}>
                            {below.map((area) => (
                                <li key={area.id} className={classes.item}>
                                    <IconCross16 color={colors.red600} />
                                    <span>
                                        <strong>{area.name}</strong> – now: {areaText(area, values)} ·{' '}
                                        {goalText(area)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    {notAnswered > 0 && answered.length > 0 && (
                        <p className={classes.note}>
                            {notAnswered === 1 ? "1 area wasn't answered." : `${notAnswered} areas weren't answered.`}
                        </p>
                    )}
                </div>
            </Card>
        </div>
    )
}
