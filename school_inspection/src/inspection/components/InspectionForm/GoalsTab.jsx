import React, { useState } from 'react'
import { Button, Checkbox } from '@dhis2/ui'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { AREAS } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { PAGE_SIZE } from './constants'
import { conditionText } from './conditionText'
import classes from './FormTabs.module.css'

// Goals have the same shape as values: { [data element id]: value }
export function GoalsTab({ values, comments, goals, hasInvalidGoals, saving, onGoalChange, onBack, onSave, onFinish }) {
    const [requestedPage, setRequestedPage] = useState(1)

    const pageCount = Math.max(1, Math.ceil(AREAS.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = AREAS.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const goalColumns = [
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
            render: (area) => area.count
                ? values[area.count] ?? '—'
                : <Checkbox checked={values[area.available] === true} disabled aria-label={`Currently present: ${area.name}`} />,
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => conditionText(area, values),
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentComment',
            label: 'Comments',
            width: '100px',
            render: (area) => comments[area.id] || '—',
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
            width: '120px',
            render: (area) => <PresenceInput area={area} values={goals} onChange={onGoalChange} />,
        },
        {
            key: 'goalCondition',
            label: 'Condition',
            width: '150px',
            render: (area) => <ConditionInput area={area} values={goals} onChange={onGoalChange} />,
        },
    ]

    return (
        <>
            <div className={`${classes.list} ${classes.comparison} ${classes.goalComparison}`}>
                <Table
                    columns={goalColumns}
                    rows={pageAreas}
                    rowKey={(area) => area.id}
                    emptyMessage="No inspection areas to set goals for."
                    columnGroups={[
                        { key: 'current-group', label: 'This Inspection', colSpan: 4 },
                        { key: 'goal-arrow-group', label: '', colSpan: 1 },
                        { key: 'goals-group', label: 'Goals', colSpan: 2 },
                    ]}
                />
                <TablePagination
                    page={page}
                    pageCount={pageCount}
                    pageSize={PAGE_SIZE}
                    total={AREAS.length}
                    onPageChange={setRequestedPage}
                />
            </div>

            <div className={`${classes.footer} ${classes.goalsFooter}`}>
                <div className={classes.goalsActions}>
                    <Button secondary onClick={onBack}>Back to Review</Button>
                    <Button disabled={hasInvalidGoals || saving} onClick={onSave}>{saving ? 'Saving...' : 'Save'}</Button>
                    <Button primary disabled={hasInvalidGoals || saving} onClick={onFinish}>Finish and send to approval</Button>
                </div>
            </div>
            {hasInvalidGoals && (
                <p className={classes.hint}>Fix the goals marked in red to continue.</p>
            )}
        </>
    )
}
