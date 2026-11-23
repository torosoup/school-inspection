import React from 'react'
import { Button } from '@dhis2/ui'
import { Table } from '../shared/Table'
import { AREAS } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { conditionText, presenceText } from './conditionText'
import { fieldsLeftText } from './validation'
import classes from './FormTabs.module.css'

// Goals have the same shape as values: { [data element id]: value }
// All areas are shown on one page, so the inspector scrolls instead of paging.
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
                    rows={AREAS}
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
