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
    ResponsiveContainer,
} from 'recharts'
import { Card, SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import { dummyInspections, conditionHistory, DE, SCHOOLS } from '../../dummyData'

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

const LEVELS = ['', 'Inadequate', 'Needs improvement', 'Good', 'Outstanding']

function Chart({ data, minimum = 3 }) {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{top:20, right: 15}}>
                <CartesianGrid/>
                <XAxis dataKey="date" tickMargin={10}/>
                <YAxis domain={[1, 4]} ticks={[1, 2, 3, 4]} tickFormatter={(v) => LEVELS[v]} width={130} />
                <ReferenceLine y={minimum} strokeDasharray="4 4" label="Minimum" />
                <Tooltip formatter={(v) => LEVELS[v]} />
                <Line type="linear" dataKey="value" strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
        </ResponsiveContainer>
    )
}

export function OverTimeCard({ schoolId = SCHOOLS.albion }) {
    const [item, setItem] = useState(ITEMS[0].id)

    // Recalculated whenever the school or the picked item changes
    const data = conditionHistory(dummyInspections, schoolId, item)

    return (
        <div className={classes.container}>
            <Card>
                <div className={classes.content}>
                    <h2 className={classes.title}>Condition over time</h2>

                    <SingleSelectField
                        label="Item"
                        selected={item}
                        onChange={({ selected }) => setItem(selected)}
                    >
                        {ITEMS.map((i) => (
                            <SingleSelectOption key={i.id} value={i.id} label={i.label} />
                        ))}
                    </SingleSelectField>

                    {data.length > 0
                        ? <Chart data={data} />
                        : <p>No data for this item yet.</p>}

                    <p className={classes.note}>Example data</p>
                </div>
            </Card>
        </div>
    )
}