import React from 'react'
import classes from "./Essential.module.css";
import {
  Card,
  Tag,
  IconCheckmark16, 
  IconCross16, 
  IconQuestion16
} from "@dhis2/ui";

import { dummyInspections, DE, SCHOOLS } from '../../dummyData'

// Which items can be picked, and their display names
const ITEMS = [
    { label: 'Electricity', id: DE.electricityAvailable },
    { label: 'Handwashing', id: DE.handwashingAvailable },
    { label: 'Clean water', id: DE.waterAvailable },
    { label: 'Toilets', id: DE.toilets },
    { label: 'Anti-bullying policy', id: DE.antiBullying },
]

export function Essential({ schoolId = SCHOOLS.albion }) {
    // Latest completed inspection for the school
    const inspection = dummyInspections
        .filter((i) => i.schoolId === schoolId && i.status === 'COMPLETED')
        .sort((a, b) => b.date.localeCompare(a.date))[0]

    return (
        <div className={classes.container}>
            <Card className={classes.content}>
                <h2 className={classes.title}>Essential facilities</h2>
                <div className={classes.tags}>
                    {ITEMS.map((item) => {
                        const value = inspection?.values[item.id]

                        if (value === undefined) {
                            return <Tag key={item.id} icon={<IconQuestion16 />}>{item.label}: no data</Tag>
                        }

                        // true, or a toilet count above 0
                        const present = value === true || value > 0

                        return present
                            ? <Tag key={item.id} positive icon={<IconCheckmark16 />}>{item.label}</Tag>
                            : <Tag key={item.id} negative icon={<IconCross16 />}>{item.label}: missing</Tag>
                    })}
                </div>
            </Card>
        </div>
    )
}