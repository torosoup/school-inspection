import React, { useState } from 'react'
import classes from './OverTimeChart.module.css'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    ReferenceLine,
    ReferenceArea,
    Tooltip,
    Legend,
    DefaultLegendContent,
    ResponsiveContainer,
} from 'recharts'
import { Card, MultiSelectField, MultiSelectOption, NoticeBox } from '@dhis2/ui'
import { CONDITION_LABELS, DE } from '../../../api/constants'
import { conditionsHistory, invalidConditions } from '../../../api/inspections/helpers'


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

const COLORS = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2']


// Adds "Minimum" after the data lines in the legend
function LegendWithMinimum(props) {
    const minimumItem = {
        value: 'Minimum (Good)',
        type: 'plainline',
        color: '#212934',
        payload: { strokeDasharray: '6 4' },
    }
    return <DefaultLegendContent {...props} payload={[...props.payload, minimumItem]} />
}

// width is only given for print. The printed copy is hidden on screen, so it can't measure its own width.
// showLegend is false when the chart has the item as its heading, so the legend would only repeat it.
function Chart({ data, items, minimum = 3, width, height = 300, showLegend = true }) {
    const chart = (
        <LineChart data={data} width={width} height={width ? height : undefined} margin={{ top: 20, right: 15 }}>
            <CartesianGrid stroke="#e8edf2" />
            <XAxis dataKey="date" tickMargin={10} />
            <YAxis domain={[1, 4]} ticks={[1, 2, 3, 4]} tickFormatter={(v) => CONDITION_LABELS[v]} width={130} />
            <ReferenceArea y1={1} y2={minimum} fill="#d32f2f" fillOpacity={0.07} />
            <ReferenceLine y={minimum} stroke="#212934" strokeDasharray="6 4" />
            <Tooltip formatter={(v) => CONDITION_LABELS[v]} />
            {showLegend && <Legend content={LegendWithMinimum} />}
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
                    isAnimationActive={!width}
                />
            ))}
        </LineChart>
    )

    if (width) {
        return chart
    }
    return (
        <ResponsiveContainer width="100%" height={height}>
            {chart}
        </ResponsiveContainer>
    )
}

// inspection is the completed inspection to show. The chart stops at its date,
// so an older inspection shows the history as it was then.
// showAll draws one chart per item instead of letting the user pick items. The report uses it.
// forPrint is for the report's paper copy: fixed-width charts, in a plain box instead of the Card.
export function OverTimeCard({ inspections, inspection, showAll = false, forPrint = false }) {
    const [items, setItems] = useState([ITEMS[0].id])
    const shownItems = showAll ? ITEMS.map((i) => i.id) : items

    const untilThisInspection = inspections.filter((i) => i.date <= inspection.date)

    // Recalculated whenever the inspection or the picked item changes
    // Each element will have this structure: {date:"", conditionIDs:""++}
    const data = conditionsHistory(untilThisInspection, inspection.schoolId, shownItems)
    const invalid = invalidConditions(untilThisInspection, inspection.schoolId, shownItems)

    // One small chart per item that has data, with the item as its heading
    function renderAllCharts() {
        const itemsWithData = shownItems.filter((id) => data.some((row) => row[id] !== undefined))
        if (itemsWithData.length === 0) {
            return <p>No data yet.</p>
        }
        return (
            <>
                <p className={classes.allNote}>The dashed line is the minimum standard (Good).</p>
                {itemsWithData.map((id) => (
                    <div key={id} className={classes.itemChart}>
                        <h3 className={classes.chartTitle}>{ITEMS.find((i) => i.id === id).label}</h3>
                        <Chart
                            data={data}
                            items={[id]}
                            height={220}
                            showLegend={false}
                            width={forPrint ? 600 : undefined}
                        />
                    </div>
                ))}
            </>
        )
    }

    const content = (
        <div className={classes.content}>
            <h2 className={classes.title}>Condition over time</h2>

            {showAll ? renderAllCharts() : (
                <>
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
                </>
            )}

            {invalid.length > 0 && (
                <div className={classes.notice}>
                    <NoticeBox error title="Some values are not shown">
                        These conditions are outside 1–4, so they are left out of the chart:
                        <ul className={classes.list}>
                            {invalid.map((v) => (
                                <li key={`${v.id}-${v.date}`}>
                                    {ITEMS.find((i) => i.id === v.id).label} on {v.date} ({v.value})
                                </li>
                            ))}
                        </ul>
                    </NoticeBox>
                </div>
            )}
        </div>
    )

    // On paper a plain box instead of the Card, so the charts can move whole to the next page
    return (
        <div className={classes.container}>
            {forPrint ? <div className={classes.printCard}>{content}</div> : <Card>{content}</Card>}
        </div>
    )
}