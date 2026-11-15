import React, { useState } from 'react'
import {
    Button,
    Checkbox,
    InputField,
    SingleSelect,
    SingleSelectOption,
} from '@dhis2/ui'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { CONDITIONS, PAGE_SIZE } from './constants'
import { conditionText } from './conditionText'
import { conditionCountError, COUNT_ERROR, isValidCount, MAX_COUNT } from './validation'
import classes from './FormSteps.module.css'

export function GoalsStep({ areas, goals, hasInvalidGoals, onGoalChange, onPreview, onSave, onFinish }) {
    const [requestedPage, setRequestedPage] = useState(1)

    const pageCount = Math.max(1, Math.ceil(areas.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = areas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    const goalsById = new Map(goals.map((goal) => [goal.id, goal]))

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
            render: (area) => conditionText(area),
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
            width: '120px',
            render: (area) => {
                const goal = goalsById.get(area.id)
                if (!goal) {
                    return null
                }
                return area.usesCount ? (
                    <InputField
                        dense
                        type="number"
                        min="0"
                        max={MAX_COUNT}
                        value={String(goal.count)}
                        aria-label={`Goal count for ${area.name}`}
                        error={!isValidCount(goal.count)}
                        validationText={isValidCount(goal.count) ? undefined : COUNT_ERROR}
                        onChange={({ value }) => onGoalChange(area.id, {
                            count: value,
                            present: isValidCount(value) ? Number(value) > 0 : goal.present,
                        })}
                    />
                ) : (
                    <Checkbox
                        checked={goal.present}
                        aria-label={`Goal presence for ${area.name}`}
                        onChange={({ checked }) => onGoalChange(area.id, { present: checked })}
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
                if (area.conditionSuffix) {
                    const error = goal.present ? conditionCountError(goal.condition, goal.count) : undefined
                    return (
                        <InputField
                            dense
                            type="number"
                            min="0"
                            max={goal.count}
                            disabled={!goal.present}
                            value={goal.present ? String(goal.condition) : ''}
                            aria-label={`Goal ${area.conditionSuffix} for ${area.name}`}
                            helpText={area.conditionSuffix}
                            error={Boolean(error)}
                            validationText={error}
                            onChange={({ value }) => onGoalChange(area.id, { condition: value })}
                        />
                    )
                }
                return (
                    <SingleSelect
                        dense
                        disabled={!goal.present}
                        selected={goal.present ? goal.condition : ''}
                        onChange={({ selected }) => onGoalChange(area.id, { condition: selected })}
                    >
                        {CONDITIONS.map((condition) => (
                            <SingleSelectOption key={condition} value={condition} label={condition} />
                        ))}
                    </SingleSelect>
                )
            },
        },
    ]

    return (
        <>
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
                <TablePagination
                    page={page}
                    pageCount={pageCount}
                    pageSize={PAGE_SIZE}
                    total={areas.length}
                    onPageChange={setRequestedPage}
                />
            </div>

            <div className={`${classes.footer} ${classes.priorityFooter}`}>
                <div className={classes.priorityActions}>
                    <Button secondary onClick={onPreview}>See Preview</Button>
                    <Button disabled={hasInvalidGoals} onClick={onSave}>Save</Button>
                    <Button primary disabled={hasInvalidGoals} onClick={onFinish}>Finish and send to approval</Button>
                </div>
            </div>
            {hasInvalidGoals && (
                <p className={classes.hint}>Fix the goal counts marked in red to continue.</p>
            )}
        </>
    )
}
