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
import { Filter } from './components/shared/Filter'
import { Table } from './components/shared/Table'
import { Toolbar } from './components/shared/Toolbar'
import classes from './InspectionForm.module.css'
import sharedClasses from './components/shared/Shared.module.css'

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

const DUMMY_PREVIOUS_AREAS = DUMMY_AREAS.map((area) => ({
    ...area,
    ...(area.id === 'de_computerLab' ? { condition: 'Needs Improvements' } : {}),
    ...(area.id === 'de_water' ? { condition: 'Outstanding' } : {}),
    ...(area.id === 'de_antiBullying' ? { present: true, condition: 'Good' } : {}),
}))

const CONDITION_RANK = {
    Outstanding: 0,
    Good: 1,
    'Needs Improvements': 2,
    Inadequate: 3,
}

function getDifference(current, previous) {
    if (!previous) {
        return { label: 'No previous data', symbol: '—', status: 'neutral' }
    }

    if (previous.present && !current.present) {
        return { label: 'No longer present', symbol: '⚠', status: 'attention' }
    }
    if (!previous.present && current.present) {
        return { label: 'Now present', symbol: '✓', status: 'improved' }
    }
    if (current.usesCount && previous.usesCount && current.count < previous.count) {
        return { label: 'Count decreased', symbol: '×', status: 'decreased' }
    }

    const previousRank = CONDITION_RANK[previous.condition]
    const currentRank = CONDITION_RANK[current.condition]
    if (previousRank !== undefined && currentRank !== undefined) {
        if (currentRank < previousRank) {
            return { label: 'Condition improved', symbol: '✓', status: 'improved' }
        }
        if (currentRank > previousRank) {
            return { label: 'Condition needs attention', symbol: '⚠', status: 'attention' }
        }
    }

    return { label: 'No change', symbol: '✓', status: 'unchanged' }
}

// ---------------------------------------------------------------------------
// Component – intended to be used as an `activePage` in the app navigation.
// Props are optional so the page also works standalone with dummy data.
// ---------------------------------------------------------------------------
export function InspectionForm({
    school,
    inspection,
    initialAreas = DUMMY_AREAS,
    previousAreas = DUMMY_PREVIOUS_AREAS,
    onCancel = () => console.log('Cancel clicked'),
    onReview = (payload) => console.log('Review clicked', payload),
    onSave = (payload) => console.log('Save clicked', payload),
    onFinish = (payload) => console.log('Finish clicked', payload),
}) {
    const [activeTab, setActiveTab] = useState('inspection')
    const [areas, setAreas] = useState(initialAreas)
    const [goals, setGoals] = useState(() => initialAreas.map((area) => ({
        id: area.id,
        present: area.usesCount ? area.count > 0 : area.present,
        count: area.count,
        condition: 'Outstanding',
    })))
    const [typeFilter, setTypeFilter] = useState('All')
    const [requestedPage, setRequestedPage] = useState(1)
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

    const visibleAreas = useMemo(
        () => areas.filter((area) => typeFilter === 'All' || area.type === typeFilter),
        [areas, typeFilter]
    )
    const pageCount = Math.max(1, Math.ceil(visibleAreas.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = visibleAreas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    const previousAreasById = useMemo(
        () => new Map(previousAreas.map((area) => [area.id, area])),
        [previousAreas]
    )
    const goalsById = useMemo(
        () => new Map(goals.map((goal) => [goal.id, goal])),
        [goals]
    )

    function handleTabChange(value) {
        setActiveTab(value)
        setRequestedPage(1)
    }

    const updateArea = (id, changes) => {
        setHasUnsavedChanges(true)
        setAreas((prev) => prev.map((area) => (area.id === id ? { ...area, ...changes } : area)))
    }

    function updateGoal(id, changes) {
        setHasUnsavedChanges(true)
        setGoals((previousGoals) => previousGoals.map((goal) => (
            goal.id === id ? { ...goal, ...changes } : goal
        )))
    }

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

    const reviewColumns = [
        {
            key: 'name',
            label: 'Area',
            width: '240px',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'previousPresence',
            label: 'Present/Count',
            width: '90px',
            render: (area) => {
                const previous = previousAreasById.get(area.id)
                if (!previous) {
                    return '—'
                }
                return previous?.usesCount
                    ? previous.count
                    : <Checkbox checked={Boolean(previous?.present)} disabled aria-label={`Previously present: ${area.name}`} />
            },
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'previousCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => previousAreasById.get(area.id)?.condition || '—',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'previousComment',
            label: 'Comments',
            width: '100px',
            render: (area) => previousAreasById.get(area.id)?.comment || '—',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentPresence',
            label: 'Present/Count',
            width: '90px',
            render: (area) => area.usesCount
                ? area.count
                : <Checkbox checked={area.present} disabled aria-label={`Currently present: ${area.name}`} />,
        },
        {
            key: 'currentCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => area.condition || '—',
        },
        {
            key: 'currentComment',
            label: 'Comments',
            width: '100px',
            render: (area) => area.comment || '—',
        },
        {
            key: 'difference',
            label: 'Difference',
            width: '80px',
            align: 'center',
            cellAlign: 'center',
            render: (area) => {
                const difference = getDifference(area, previousAreasById.get(area.id))
                return (
                    <span
                        className={`${classes.differenceIcon} ${classes[difference.status]}`}
                        title={difference.label}
                        aria-label={difference.label}
                        role="img"
                    >
                        {difference.symbol}
                    </span>
                )
            },
            cellProps: (area) => {
                const difference = getDifference(area, previousAreasById.get(area.id))
                return difference.status === 'attention'
                    ? { backgroundColor: '#ffd7dc' }
                    : difference.status === 'decreased'
                        ? { backgroundColor: '#ffedb5' }
                        : difference.status === 'improved'
                            ? { backgroundColor: '#e0f2ef' }
                            : {}
            },
        },
    ]

    const priorityColumns = [
        {
            key: 'name',
            label: 'Area',
            width: '220px',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentPresence',
            label: 'Present/Count',
            width: '90px',
            render: (area) => area.usesCount
                ? area.count
                : <Checkbox checked={area.present} disabled aria-label={`Currently present: ${area.name}`} />,
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => area.condition || '—',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentComment',
            label: 'Comments',
            width: '100px',
            render: (area) => area.comment || '—',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'goalArrow',
            label: '',
            width: '56px',
            align: 'center',
            cellAlign: 'center',
            render: () => <span className={classes.goalArrow} aria-hidden="true">→</span>,
        },
        {
            key: 'goalPresence',
            label: 'Present/Count',
            width: '100px',
            render: (area) => {
                const goal = goalsById.get(area.id)
                if (!goal) {
                    return null
                }
                return area.usesCount ? (
                    <Input
                        dense
                        type="number"
                        min="0"
                        value={String(goal.count)}
                        aria-label={`Goal count for ${area.name}`}
                        onChange={({ value }) => {
                            const count = Math.max(0, Number(value) || 0)
                            updateGoal(area.id, { count, present: count > 0 })
                        }}
                    />
                ) : (
                    <Checkbox
                        checked={goal.present}
                        aria-label={`Goal presence for ${area.name}`}
                        onChange={({ checked }) => updateGoal(area.id, { present: checked })}
                    />
                )
            },
        },
        {
            key: 'goalCondition',
            label: 'Condition',
            width: '150px',
            render: (area) => {
                const goal = goalsById.get(area.id)
                if (!goal) {
                    return null
                }
                return (
                    <SingleSelect
                        dense
                        disabled={!goal.present}
                        selected={goal.condition}
                        onChange={({ selected }) => updateGoal(area.id, { condition: selected })}
                    >
                        {CONDITIONS.map((condition) => (
                            <SingleSelectOption key={condition} value={condition} label={condition} />
                        ))}
                    </SingleSelect>
                )
            },
        },
    ]

    // Placeholder: later this will build the dataValues array for the DHIS2 event
    const buildDataValues = () =>
        areas.map((a) => ({
            dataElement: a.id,
            value: JSON.stringify({ present: a.present, count: a.count, condition: a.condition, comment: a.comment }),
        }))

    function handleSave() {
        onReview(buildDataValues())
        setHasUnsavedChanges(false)
    }

    function buildGoalValues() {
        return goals.map((goal) => ({
            areaId: goal.id,
            present: goal.present,
            count: goal.count,
            condition: goal.present ? goal.condition : '',
        }))
    }

    function handleSaveGoals() {
        onSave({ inspection: buildDataValues(), goals: buildGoalValues() })
        setHasUnsavedChanges(false)
    }

    function handleFinish() {
        onFinish({ inspection: buildDataValues(), goals: buildGoalValues() })
        setHasUnsavedChanges(false)
    }

    return (
        <div>
            <h1 className={classes.title}>
                {activeTab === 'review'
                    ? 'Review and Compare Inspections'
                    : activeTab === 'priority'
                        ? 'Set Goals for Next Inspection'
                        : 'Routine Inspection'}
            </h1>
            <p className={classes.subtitle}>
                <strong>School:</strong> {displaySchool.name} | <strong>District:</strong> {displaySchool.district}
                {activeTab !== 'inspection' && (
                    <> | {hasUnsavedChanges ? 'Unsaved changes' : 'All current changes saved'}</>
                )}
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
                    <div className={sharedClasses.pagination}>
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
                <div className={`${classes.list} ${classes.comparison}`}>
                    <Table
                        columns={reviewColumns}
                        rows={pageAreas}
                        rowKey={(area) => area.id}
                        emptyMessage="No inspection areas to compare."
                        columnGroups={[
                            { label: 'Previous Inspection', colSpan: 4 },
                            { label: 'This Inspection', colSpan: 3 },
                            { label: 'Improved?', colSpan: 1 },
                        ]}
                    />
                    <div className={sharedClasses.pagination}>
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

            {activeTab === "priority" && (
                <div className={`${classes.list} ${classes.comparison} ${classes.goalComparison}`}>
                    <Table
                        columns={priorityColumns}
                        rows={pageAreas}
                        rowKey={(area) => area.id}
                        emptyMessage="No inspection areas to set goals for."
                        columnGroups={[
                            { key: 'current-group', label: 'This Inspection', colSpan: 4 },
                            { key: 'goal-arrow-group', label: '', colSpan: 1 },
                            { key: 'goals-group', label: 'Goals', colSpan: 2 },
                        ]}
                    />
                    <div className={sharedClasses.pagination}>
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
                <div className={classes.footer}>
                    <ButtonStrip>
                        <Button secondary onClick={() => handleTabChange('inspection')}>Back</Button>
                        <Button primary onClick={handleSave}>Save</Button>
                        <Button onClick={() => handleTabChange('priority')}>Set Goals for next inspection</Button>
                    </ButtonStrip>
                </div>
            )}
            {activeTab === "priority" && (
                <div className={`${classes.footer} ${classes.priorityFooter}`}>
                    <div className={classes.priorityActions}>
                        <Button secondary onClick={() => handleTabChange('review')}>See Preview</Button>
                        <Button onClick={handleSaveGoals}>Save</Button>
                        <Button primary onClick={handleFinish}>Finish and send to approval</Button>
                    </div>
                </div>
            )}

            {activeTab === "inspection" && (
                <div className={classes.footer}>
                    <ButtonStrip>
                        <Button destructive secondary onClick={onCancel}>Cancel</Button>
                        <Button primary onClick={() => handleTabChange('review')}>Review</Button>
                    </ButtonStrip>
                </div>
            )}
        </div>
    );
}

export default InspectionForm
