import React from 'react'
import { Card, colors, IconCross16 } from '@dhis2/ui'
import { AREAS } from '../../../inspection/components/InspectionForm/areas'
import { meetsStandard } from '../../standards'
import classes from './Summary.module.css'

// Which areas are below the minimum standard, kept short like the other goal cards (prototype Q2):
// one big number and the area names. Areas without an answer are counted on their own,
// so an unfinished inspection doesn't look fine.
export function SummaryCard({ inspection }) {
    const values = inspection.values
    const answered = AREAS.filter((area) => meetsStandard(area, values) !== null)
    const below = AREAS.filter((area) => meetsStandard(area, values) === false)
    const notAnswered = AREAS.length - answered.length

    function renderContent() {
        if (answered.length === 0) {
            return <p className={classes.note}>No areas were answered.</p>
        }
        return (
            <>
                <p className={classes.bigNumber}>
                    {below.length} <span className={classes.ofTotal}>of {answered.length}</span>
                </p>
                {below.length === 0 ? (
                    <p className={classes.note}>
                        {answered.length === AREAS.length
                            ? `All ${AREAS.length} areas meet the minimum standard.`
                            : `All ${answered.length} answered areas meet the minimum standard.`}
                    </p>
                ) : (
                    <ul className={classes.list}>
                        {below.map((area) => (
                            <li key={area.id} className={classes.item}>
                                <IconCross16 color={colors.red600} />
                                {area.name}
                            </li>
                        ))}
                    </ul>
                )}
                {notAnswered > 0 && (
                    <p className={classes.note}>
                        {notAnswered === 1 ? "1 area wasn't answered." : `${notAnswered} areas weren't answered.`}
                    </p>
                )}
            </>
        )
    }

    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.calmTitle}>Below the minimum standard</h2>
                    {renderContent()}
                </div>
            </Card>
        </div>
    )
}
