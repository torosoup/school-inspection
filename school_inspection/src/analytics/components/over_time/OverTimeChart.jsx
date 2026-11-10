import React, { useState } from 'react'
import classes from './OverTimeChart.module.css'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    ReferenceLine,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts'
import { Card, MultiSelectField, MultiSelectOption } from '@dhis2/ui'
import { dummyInspections, conditionsHistory, DE } from '../../../api/dummyData'


// Which items can be picked, and their display names
const ITEMS = [
    { label: 'Computer lab', id: DE.labCondition },
    { label: 'Electricity', id: DE.electricityCondition },
    { label: 'Handwashing facilities', id: DE.handwashingCondition },
    { label: 'Library', id: DE.libraryCondition },
    { label: 'Clean water', id: DE.waterCondition },
    { label: 'Playground or yard', id: DE.playgroundCondition },
    { label: 'Toilets', id: DE.toiletsCondition },
]

const LEVELS = { 1: 'Inadequate', 2: 'Needs improvement', 3: 'Good', 4: 'Outstanding' }

const COLORS = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2']


function Chart({ data, items, minimum = 3 }) {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 20, right: 15 }}>
                <CartesianGrid />
                <XAxis dataKey="date" tickMargin={10} />
                <YAxis domain={[1, 4]} ticks={[1, 2, 3, 4]} tickFormatter={(v) => LEVELS[v]} width={130} />
                <ReferenceLine y={minimum} strokeDasharray="4 4" label="Minimum" />
                <Tooltip formatter={(v) => LEVELS[v]} />
                <Legend />
                {items.map((id, index) => (
                    <Line
                        key={id}
                        type="linear"
                        dataKey={id}
                        name={ITEMS.find((i) => i.id === id).label}
                        stroke={COLORS[index % COLORS.length]}
                        strokeWidth={3}
                        dot={{ r: 5 }}
                        connectNulls
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
    )
}

export function OverTimeCard({ schoolId }) {
    const [items, setItems] = useState([ITEMS[0].id])

    // Recalculated whenever the school or the picked item changes
    // Each element will have this structure: {date:"", conditionIDs:""++}
    const data = conditionsHistory(dummyInspections, schoolId, items)

    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.title}>Condition over time</h2>

                    <MultiSelectField
                        label="Item"
                        selected={items}
                        onChange={({ selected }) => setItems(selected)}
                    >
                        {ITEMS.map((i) => (
                            <MultiSelectOption key={i.id} value={i.id} label={i.label} />
                        ))}
                    </MultiSelectField>

                    {items.length > 0 && data.length > 0
                        ? <Chart data={data} items={items} />
                        : <p>No data for the selected items yet.</p>}

                </div>
            </Card>
        </div>
    )
}