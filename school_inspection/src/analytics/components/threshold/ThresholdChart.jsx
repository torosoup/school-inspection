import React from 'react'
import classes from "./ThresholdChart.module.css";
import { CONDITION_LABELS, DE, isValidCondition } from '../../../api/constants'
import { latestCompleted } from '../../../api/inspections'
import {
  Card,
colors,
  IconCheckmark16,
  IconCross16,
} from "@dhis2/ui";

const MINIMUM_CONDITION = 3   // Good
const MINIMUM_CLEAN_SHARE = 80 // % of classrooms clean and secure

// Condition items: the Yes/No field and the 1–4 field
const ITEMS = [
    { label: 'Computer lab', available: DE.labAvailable, condition: DE.labCondition },
    { label: 'Electricity', available: DE.electricityAvailable, condition: DE.electricityCondition },
    { label: 'Handwashing', available: DE.handwashingAvailable, condition: DE.handwashingCondition },
    { label: 'Library', available: DE.libraryAvailable, condition: DE.libraryCondition },
    { label: 'Clean water', available: DE.waterAvailable, condition: DE.waterCondition },
    { label: 'Playground or yard', available: DE.playgroundAvailable, condition: DE.playgroundCondition },
    { label: 'Toilets', available: null, condition: DE.toiletsCondition },
]

// Status: 'met' | 'notMet' | 'noData' | 'invalid'
const STYLE = {
    met: { color: colors.green600, icon: <IconCheckmark16 color={colors.green600} /> },
    notMet: { color: colors.red600, icon: <IconCross16 color={colors.red600} /> },
    noData: { color: colors.grey500, icon: null },
    invalid: { color: colors.grey900, icon: null },
}

// Helperfunction for creating condition row (1–4 scale)
function conditionRow(item, values) {
    const row = { label: item.label, percent: 0, marker: MINIMUM_CONDITION * 25 }

    if (values[item.available] === false) {
        return { ...row, status: 'notMet', text: 'Not present' }
    }

    const value = values[item.condition]
    if (value === undefined) {
        return { ...row, status: 'noData', text: 'No data' }
    }
    if (!isValidCondition(value)) {
        return { ...row, status: 'invalid', text: `Invalid value (${value})` }
    }

    const met = value >= MINIMUM_CONDITION
    return {
        ...row,
        percent: value * 25,
        status: met ? 'met' : 'notMet',
        text: `${met ? 'Met' : 'Not met'} · ${CONDITION_LABELS[value]} (${value} of 4)`,
    }
}

// Helperfunction for creating classrooms row (a share, not a condition)
function classroomRow(values) {
    const total = values[DE.classroomsTotal]
    const clean = values[DE.classroomsClean]
    const row = { label: 'Classrooms clean and secure', percent: 0, marker: MINIMUM_CLEAN_SHARE }

    if (!total || clean === undefined) {
        return { ...row, status: 'noData', text: 'No data' }
    }

    const share = Math.round((clean / total) * 100)
    const met = share >= MINIMUM_CLEAN_SHARE
    return {
        ...row,
        percent: Math.min(share, 100),
        status: met ? 'met' : 'notMet',
        text: `${met ? 'Met' : 'Not met'} · ${clean} of ${total} (${share}%)`,
    }
}


// Draws one row
function Row({ label, percent, marker, status, text }) {
    const { color, icon } = STYLE[status]
    return (
        <div className={classes.row}>
            <span>{label}</span>
            <div className={classes.track}>
                <div className={classes.bar} style={{ width: `${percent}%`, background: color }} />
                <div className={classes.marker} style={{ left: `${marker}%` }} />
            </div>
            <span className={classes.status} style={{ color }}>
                {icon}
                {text}
            </span>
        </div>
    )
}


function ThresholdChart({ inspections, schoolId }) {
    const inspection = latestCompleted(inspections, schoolId)

    if (!inspection) {
        return <Card><p className={classes.content}>No completed inspection yet.</p></Card>
    }

    const rows = [
        classroomRow(inspection.values),
        ...ITEMS.map((item) => conditionRow(item, inspection.values)),
    ]

    return (
        <>
        <span className={classes.note}>
            Minimum: Good (3 of 4) · Classrooms: {MINIMUM_CLEAN_SHARE}% clean and secure
        </span>
        {rows.map((row) => <Row key={row.label} {...row} />)}
        </>
    )
}


export function ThresholdCard({ inspections, schoolId }) {
    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.title} >Against minimum standard</h2>
                    <ThresholdChart inspections={inspections} schoolId={schoolId}/>
                </div>
            </Card>
        </div>
    )
}