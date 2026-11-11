import React, { useMemo, useState } from 'react'
import {
    Button,
    ButtonStrip,
    Checkbox,
    Input,
    Pagination,
    SegmentedControl,
    SingleSelect,
    SingleSelectOption,
} from '@dhis2/ui'
import { Filter } from './components/Filter'
import { Table } from './components/Table'
import { Toolbar } from './components/Toolbar'
import classes from './components/InspectionContent.module.css'

const AREA_TYPES = ['All', 'Facilities', 'Safety', 'Learning']
const CONDITIONS = ['Outstanding', 'Good', 'Needs Improvements', 'Inadequate']
const PAGE_SIZE = 6
const TABS = [
    { label: 'Inspection', value: 'inspection' },
    { label: 'Review', value: 'review' },
    { label: 'Priority Areas', value: 'priority' },
]

// ---------------------------------------------------------------------------
// DUMMY DATA – replace with data from the DHIS2 API later.
// Each area will map to ONE data element in the inspection program stage:
//   area.id  ->  dataElement id (placeholder ids for now)
// ---------------------------------------------------------------------------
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
    school,
    inspection,
    initialAreas = DUMMY_AREAS,
    onCancel = () => console.log('Cancel clicked'),
    onReview = (payload) => console.log('Review clicked', payload),
}) {
    const [activeTab, setActiveTab] = useState('inspection')
    const [areas, setAreas] = useState(initialAreas)
    const [typeFilter, setTypeFilter] = useState('All')
    const [requestedPage, setRequestedPage] = useState(1)

    const visibleAreas = useMemo(
        () => areas.filter((area) => typeFilter === 'All' || area.type === typeFilter),
        [areas, typeFilter]
    )
    const pageCount = Math.max(1, Math.ceil(visibleAreas.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = visibleAreas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    function handleTabChange(value) {
        setActiveTab(value)
        setRequestedPage(1)
    }

    const updateArea = (id, changes) =>
        setAreas((prev) => prev.map((a) => (a.id === id ? { ...a, ...changes } : a)))

    const displaySchool = school ?? {
        ...DUMMY_SCHOOL,
        name: inspection?.school ?? DUMMY_SCHOOL.name,
    }

    const columns = [
        { key: 'name', label: 'Area' },
        {
            key: 'presence',
            label: 'Present/ Count',
            width: '100px',
            render: (area) => area.usesCount ? (
                <Input
                    dense
                    type="number"
                    min="0"
                    value={String(area.count)}
                    onChange={({ value }) => updateArea(area.id, {
                        count: Number(value),
                        present: Number(value) > 0,
                    })}
                />
            ) : (
                <Checkbox
                    checked={area.present}
                    onChange={({ checked }) => updateArea(area.id, {
                        present: checked,
                        condition: checked ? area.condition : '',
                    })}
                />
            ),
        },
        {
            key: 'condition',
            label: 'Condition',
            width: '150px',
            render: (area) => (
                <SingleSelect
                    dense
                    disabled={!area.present}
                    selected={area.condition}
                    onChange={({ selected }) => updateArea(area.id, { condition: selected })}
                >
                    {CONDITIONS.map((condition) => (
                        <SingleSelectOption key={condition} value={condition} label={condition} />
                    ))}
                </SingleSelect>
            ),
        },
        {
            key: 'comment',
            label: 'Comments',
            render: (area) => (
                <Input
                    dense
                    placeholder="Write comment here"
                    value={area.comment}
                    onChange={({ value }) => updateArea(area.id, { comment: value })}
                />
            ),
        },
    ]

    // Placeholder: later this will build the dataValues array for the DHIS2 event
    const buildDataValues = () =>
        areas.map((a) => ({
            dataElement: a.id,
            value: JSON.stringify({ present: a.present, count: a.count, condition: a.condition, comment: a.comment }),
        }))

    return (
        <div>
            <h1 className={classes.title}>Routine Inspection</h1>
            <p className={classes.subtitle}>
                <strong>School:</strong> {displaySchool.name} | <strong>District:</strong> {displaySchool.district}
            </p>

            <div className={classes.tabs}>
                <SegmentedControl
                    ariaLabel="Inspection form"
                    options={TABS}
                    selected={activeTab}
                    onChange={({ value }) => handleTabChange(value)}
                />
            </div>

            {activeTab === "inspection" && (
                <div className={classes.list}>
                    <Toolbar>
                        <Filter
                            label="Type"
                            inputWidth="160px"
                            options={AREA_TYPES.map((type) => ({ value: type, label: type }))}
                            selected={typeFilter}
                            onChange={(value) => {
                                setTypeFilter(value)
                                setRequestedPage(1)
                            }}
                        />
                    </Toolbar>
                    <Table
                        columns={columns}
                        rows={pageAreas}
                        rowKey={(area) => area.id}
                        emptyMessage="No inspection areas to show."
                    />
                    <div className={classes.pagination}>
                        <Pagination
                            hidePageSizeSelect
                            page={page}
                            pageCount={pageCount}
                            pageSize={PAGE_SIZE}
                            total={visibleAreas.length}
                            onPageChange={setRequestedPage}
                        />
                    </div>
                </div>
            )}

            {activeTab === "review" && (
                <div className={classes.form}>
                    <p className={classes.placeholder}>Review tab – placeholder</p>
                </div>
            )}
            {activeTab === "priority" && (
                <div className={classes.form}>
                    <p className={classes.placeholder}>Priority Areas tab – placeholder</p>
                </div>
            )}

            <div className={classes.footer}>
                <ButtonStrip>
                    <Button destructive secondary onClick={onCancel}>Cancel</Button>
                    <Button primary onClick={() => onReview(buildDataValues())}>Review</Button>
                </ButtonStrip>
            </div>
        </div>
    );
}

export default InspectionForm
