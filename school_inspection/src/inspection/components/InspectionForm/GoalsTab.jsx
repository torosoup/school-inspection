import React, { useState } from 'react'
import { Button } from '@dhis2/ui'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { AREAS } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { PAGE_SIZE } from './constants'
import { conditionText, presenceText } from './conditionText'
import { fieldsLeftText } from './validation'
import classes from './FormTabs.module.css'

// Goals have the same shape as values: { [data element id]: value }
// hasInvalidGoals locks Finish. hasWrongGoals (red fields) also locks Save. emptyGoalFields is how many are left.
export function GoalsTab({
    values,
    comments,
    goals,
    hasInvalidGoals,
    hasWrongGoals,
    emptyGoalFields,
    saving,
    onGoalChange,
    onReset,
    onBack,
    onSave,
    onFinish,
}) {
    const [requestedPage, setRequestedPage] = useState(1)

    const pageCount = Math.max(1, Math.ceil(AREAS.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = AREAS.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const goalColumns = [
        {
            key: 'name',
            label: 'Area',
            width: '150px',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentPresence',
            label: 'Present/Count',
            width: '70px',
            render: (area) => presenceText(area, values),
        },
        {
            key: 'currentCondition',
            label: 'Condition',
            width: '100px',
            render: (area) => conditionText(area, values),
        },
        {
            key: 'currentComment',
            label: 'Comments',
            width: '90px',
            render: (area) => comments[area.id] || '—',
        },
        {
            key: 'goalArrow',
            label: '',
            width: '32px',
            align: 'center',
            cellAlign: 'center',
            render: () => <span className={classes.goalArrow} aria-hidden="true">→</span>,
        },
        {
            key: 'goalPresence',
            label: 'Present/Count',
            width: '100px',
            render: (area) => <PresenceInput area={area} values={goals} onChange={onGoalChange} />,
        },
        {
            key: 'goalCondition',
            label: 'Condition',
            // Wide enough for the dropdown, its error icon and "Needs improvement"
            width: '180px',
            render: (area) => <ConditionInput area={area} values={goals} onChange={onGoalChange} />,
        },
    ]

    return (
        <>
            <div className={`${classes.list} ${classes.comparison}`}>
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
                {/* The same place as Reset inspection on the Inspection tab.
                    onReset is null when the goals are already the same as this inspection's answers. */}
                {onReset && (
                    <div className={classes.footnote}>
                        <button type="button" className={classes.textButton} onClick={onReset}>
                            Reset goals
                        </button>
                    </div>
                )}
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
                    <Button disabled={hasWrongGoals || saving} onClick={onSave}>{saving ? 'Saving...' : 'Save'}</Button>
                    <Button primary disabled={hasInvalidGoals || saving} onClick={onFinish}>Finish inspection</Button>
                </div>
            </div>
            {hasWrongGoals && (
                <p className={classes.hint}>Fix the goals marked in red to continue.</p>
            )}
            {!hasWrongGoals && emptyGoalFields > 0 && (
                <p className={classes.leftHint}>{fieldsLeftText(emptyGoalFields)}</p>
            )}
        </>
    )
}
