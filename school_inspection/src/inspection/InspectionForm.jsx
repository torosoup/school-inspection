import React, { useMemo, useState } from 'react'
import {
    Button,
    ButtonStrip,
    Checkbox,
    Input,
    SingleSelect,
    SingleSelectOption,
    Tab,
    TabBar,
    Table,
    TableBody,
    TableCell,
    TableCellHead,
    TableHead,
    TableRow,
    TableRowHead,
} from '@dhis2/ui'

// ---------------------------------------------------------------------------
// DUMMY DATA – replace with data from the DHIS2 API later.
// Each area will map to ONE data element in the inspection program stage:
//   area.id  ->  dataElement id (placeholder ids for now)
// ---------------------------------------------------------------------------
const CONDITIONS = ['Outstanding', 'Good', 'Needs Improvements', 'Inadequate']

const AREA_TYPES = ['All', 'Facilities', 'Safety', 'Learning']

const DUMMY_SCHOOL = { name: 'Atta Awun Islamic LBS', district: 'A district' }

const DUMMY_AREAS = [
    { id: 'de_computerLab', name: 'Computer lab for learners', type: 'Learning', usesCount: false, present: true, count: 1, condition: 'Outstanding', comment: '' },
    { id: 'de_electricity', name: 'Electricity supply', type: 'Facilities', usesCount: false, present: true, count: 1, condition: 'Good', comment: '' },
    { id: 'de_handwashing', name: 'Handwashing facilities', type: 'Facilities', usesCount: false, present: true, count: 1, condition: 'Outstanding', comment: '' },
    { id: 'de_library', name: 'School library', type: 'Learning', usesCount: false, present: true, count: 1, condition: 'Outstanding', comment: '' },
    { id: 'de_classrooms', name: 'Classrooms that are clean and secure', type: 'Facilities', usesCount: true, present: true, count: 10, condition: 'Outstanding', comment: 'Very good!' },
    { id: 'de_water', name: 'Clean water to drink for learners', type: 'Facilities', usesCount: false, present: true, count: 1, condition: 'Needs Improvements', comment: '' },
    { id: 'de_playground', name: 'Playground or yard', type: 'Safety', usesCount: false, present: true, count: 1, condition: 'Inadequate', comment: '' },
    { id: 'de_toilets', name: 'Toilets', type: 'Facilities', usesCount: true, present: true, count: 10, condition: 'Outstanding', comment: '' },
    { id: 'de_antiBullying', name: 'Anti-bullying policies and intervention for learners', type: 'Safety', usesCount: false, present: false, count: 0, condition: '', comment: '' },
]

// ---------------------------------------------------------------------------
// Component – intended to be used as an `activePage` in the app navigation.
// Props are optional so the page also works standalone with dummy data.
// ---------------------------------------------------------------------------
export function InspectionForm({
    school = DUMMY_SCHOOL,
    initialAreas = DUMMY_AREAS,
    onCancel = () => console.log('Cancel clicked'),
    onReview = (payload) => console.log('Review clicked', payload),
}) {
    const [activeTab, setActiveTab] = useState('inspection')
    const [typeFilter, setTypeFilter] = useState('All')
    const [areas, setAreas] = useState(initialAreas)

    const visibleAreas = useMemo(
        () => areas.filter((a) => typeFilter === 'All' || a.type === typeFilter),
        [areas, typeFilter]
    )

    const updateArea = (id, changes) =>
        setAreas((prev) => prev.map((a) => (a.id === id ? { ...a, ...changes } : a)))

    // Placeholder: later this will build the dataValues array for the DHIS2 event
    const buildDataValues = () =>
        areas.map((a) => ({
            dataElement: a.id,
            value: JSON.stringify({ present: a.present, count: a.count, condition: a.condition, comment: a.comment }),
        }))

    return (
        <div style={styles.page}>
            <h1 style={styles.title}>Routine Inspection</h1>
            <p style={styles.subtitle}>
                <strong>School:</strong> {school.name} | <strong>District:</strong> {school.district}
            </p>

            <div style={styles.card}>
                <div style={styles.tabWrap}>
                    <TabBar>
                        <Tab selected={activeTab === 'inspection'} onClick={() => setActiveTab('inspection')}>Inspection</Tab>
                        <Tab selected={activeTab === 'review'} onClick={() => setActiveTab('review')}>Review</Tab>
                        <Tab selected={activeTab === 'priority'} onClick={() => setActiveTab('priority')}>Priority Areas</Tab>
                    </TabBar>
                </div>

                {activeTab === 'inspection' && (
                    <>
                        <h2 style={styles.sectionTitle}>Inspection Areas</h2>

                        <div style={styles.filter}>
                            <SingleSelect
                                dense
                                prefix="Type"
                                selected={typeFilter}
                                onChange={({ selected }) => setTypeFilter(selected)}
                            >
                                {AREA_TYPES.map((t) => (
                                    <SingleSelectOption key={t} value={t} label={t} />
                                ))}
                            </SingleSelect>
                        </div>

                        <Table>
                            <TableHead>
                                <TableRowHead>
                                    <TableCellHead>Area</TableCellHead>
                                    <TableCellHead>Present/ Count</TableCellHead>
                                    <TableCellHead>Condition</TableCellHead>
                                    <TableCellHead>Comments</TableCellHead>
                                </TableRowHead>
                            </TableHead>
                            <TableBody>
                                {visibleAreas.map((area) => (
                                    <TableRow key={area.id}>
                                        <TableCell>{area.name}</TableCell>

                                        <TableCell>
                                            {area.usesCount ? (
                                                <Input
                                                    dense
                                                    type="number"
                                                    min="0"
                                                    value={String(area.count)}
                                                    onChange={({ value }) =>
                                                        updateArea(area.id, {
                                                            count: Number(value),
                                                            present: Number(value) > 0,
                                                        })
                                                    }
                                                />
                                            ) : (
                                                <Checkbox
                                                    checked={area.present}
                                                    onChange={({ checked }) =>
                                                        updateArea(area.id, {
                                                            present: checked,
                                                            // not present -> no condition can be given
                                                            condition: checked ? area.condition : '',
                                                        })
                                                    }
                                                />
                                            )}
                                        </TableCell>

                                        <TableCell>
                                            <SingleSelect
                                                dense
                                                disabled={!area.present}
                                                selected={area.condition}
                                                onChange={({ selected }) => updateArea(area.id, { condition: selected })}
                                            >
                                                {CONDITIONS.map((c) => (
                                                    <SingleSelectOption key={c} value={c} label={c} />
                                                ))}
                                            </SingleSelect>
                                        </TableCell>

                                        <TableCell>
                                            <Input
                                                dense
                                                placeholder="Write comment here"
                                                value={area.comment}
                                                onChange={({ value }) => updateArea(area.id, { comment: value })}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {/* Placeholder pagination footer (wireframe) */}
                        <div style={styles.pagination}>
                            Page 1 of 1, Items 1-{visibleAreas.length} of {visibleAreas.length}
                        </div>
                    </>
                )}

                {activeTab === 'review' && <p style={styles.placeholder}>Review tab – placeholder</p>}
                {activeTab === 'priority' && <p style={styles.placeholder}>Priority Areas tab – placeholder</p>}
            </div>

            <div style={styles.footer}>
                <ButtonStrip>
                    <Button destructive secondary onClick={onCancel}>Cancel</Button>
                    <Button primary onClick={() => onReview(buildDataValues())}>Review</Button>
                </ButtonStrip>
            </div>
        </div>
    )
}

const styles = {
    page: { padding: '16px 24px' },
    title: { margin: 0, fontSize: 24, fontWeight: 500 },
    subtitle: { margin: '4px 0 16px', fontSize: 13, color: '#4a5768' },
    card: { border: '1px dashed #a0adba', borderRadius: 4, padding: 16, background: '#fff' },
    tabWrap: { display: 'flex', justifyContent: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 18, fontWeight: 600, margin: '8px 0' },
    filter: { width: 160, marginBottom: 8 },
    pagination: { textAlign: 'right', fontSize: 12, color: '#4a5768', marginTop: 8 },
    placeholder: { padding: 24, color: '#6c7787' },
    footer: { display: 'flex', justifyContent: 'center', marginTop: 24 },
}

export default InspectionForm
