import React from 'react'
import classes from "./Essential.module.css";
import {
  Card,
  colors,
  IconCheckmark16,
  IconCross16,
  IconQuestion16
} from "@dhis2/ui";

import { DE } from '../../../api/constants'

// Which items can be picked, and their display names
const ITEMS = [
    { label: 'Electricity', id: DE.electricityAvailable },
    { label: 'Handwashing', id: DE.handwashingAvailable },
    { label: 'Clean water', id: DE.waterAvailable },
    { label: 'Toilets', id: DE.toilets },
    { label: 'Anti-bullying policy', id: DE.antiBullying },
]

// inspection is the completed inspection to show
export function Essential({ inspection }) {
    return (
        <div className={classes.container}>
            <Card className={classes.content}>
                <h2 className={classes.title}>Essential facilities</h2>
                <div className={classes.tags}>
                    {ITEMS.map((item) => {
                        const value = inspection.values[item.id]

                        // An icon and the name, the same as the Summary and Threshold cards
                        if (value === undefined) {
                            return (
                                <span key={item.id} className={classes.item}>
                                    <IconQuestion16 color={colors.grey600} /> {item.label}: no data
                                </span>
                            )
                        }

                        // true, or a toilet count above 0
                        const present = value === true || value > 0

                        return present ? (
                            <span key={item.id} className={classes.item}>
                                <IconCheckmark16 color={colors.green600} /> {item.label}
                            </span>
                        ) : (
                            <span key={item.id} className={classes.item}>
                                <IconCross16 color={colors.red600} /> {item.label}: missing
                            </span>
                        )
                    })}
                </div>
            </Card>
        </div>
    )
}