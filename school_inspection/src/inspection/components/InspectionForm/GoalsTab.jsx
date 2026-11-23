import React, { useEffect, useRef } from 'react'
import { Button, NoticeBox, Switch } from '@dhis2/ui'
import { Table } from '../shared/Table'
import { AREAS } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { conditionText, presenceText } from './conditionText'
import { fieldsLeftText } from './validation'
import classes from './FormTabs.module.css'

// The light grey for cells that can't be changed here (DHIS2's grey200, as on the Review tab)
const GREY = { backgroundColor: '#f3f5f7' }

// Goals have the same shape as values: { [data element id]: value }
// All areas are shown on one page, so the inspector scrolls instead of paging.
// goalAreaIds are the areas whose "New goal" switch is on. Only those goals can be changed;
// the others are the same as this inspection and are shown as grey text.
// hasWrongGoals (red fields) locks Save. emptyGoalFields is how many are left.
// missingClicks counts the clicks on Finish while something was missing. missingAreaIds are the areas
// that were empty at that click, and missingCount is how many of them are still empty (see InspectionForm).
export function GoalsTab({
    values,
    comments,
    goals,
    goalAreaIds,
    hasWrongGoals,
    emptyGoalFields,
    missingClicks,
    missingAreaIds,
    missingCount,
    saving,
    onGoalChange,
    onToggleGoal,
    onReset,
    onBack,
    onSave,
    onFinish,
}) {
    const noticeRef = useRef(null)

    // After Finish was clicked too early, the goals empty at that click are red,
    // and a warning shows until they are filled in
    const showWarning = missingClicks > 0 && (hasWrongGoals || missingCount > 0)

    // Each click on Finish scrolls up to the warning, so the inspector sees it
    useEffect(() => {
        if (missingClicks > 0) {
            noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }, [missingClicks])

    function isNewGoal(area) {
        return goalAreaIds.includes(area.id)
    }

    // A new goal's cells are white, the others grey
    function goalCellColor(area) {
        return isNewGoal(area) ? {} : GREY
    }

    const goalColumns = [
        {
            key: 'name',
            label: 'Area',
            width: '150px',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        // This inspection's answers are always grey, since they can't be changed here
        {
            key: 'currentPresence',
            label: 'Present/Count',
            width: '70px',
            cellProps: () => GREY,
            render: (area) => <span className={classes.muted}>{presenceText(area, values)}</span>,
        },
        {
            key: 'currentCondition',
            label: 'Condition',
            width: '100px',
            cellProps: () => GREY,
            render: (area) => <span className={classes.muted}>{conditionText(area, values)}</span>,
        },
        {
            key: 'currentComment',
            label: 'Comments',
            width: '90px',
            cellProps: () => GREY,
            render: (area) => <span className={classes.muted}>{comments[area.id] || '—'}</span>,
        },
        {
            key: 'newGoal',
            label: 'New goal',
            width: '80px',
            align: 'center',
            cellAlign: 'center',
            className: classes.separator,
            cellProps: goalCellColor,
            render: (area) => (
                <Switch
                    checked={isNewGoal(area)}
                    aria-label={`New goal: ${area.name}`}
                    onChange={({ checked }) => onToggleGoal(area, checked)}
                />
            ),
        },
        // A goal can only be changed when its switch is on. Otherwise it's the same as now.
        {
            key: 'goalPresence',
            label: 'Present/Count',
            width: '100px',
            cellProps: goalCellColor,
            render: (area) =>
                isNewGoal(area) ? (
                    <PresenceInput area={area} values={goals} onChange={onGoalChange} />
                ) : (
                    <span className={classes.muted}>{presenceText(area, values)}</span>
                ),
        },
        {
            key: 'goalCondition',
            label: 'Condition',
            // Wide enough for the dropdown, its error icon and "Needs improvement"
            width: '180px',
            cellProps: goalCellColor,
            render: (area) =>
                isNewGoal(area) ? (
                    <ConditionInput
                        area={area}
                        values={goals}
                        onChange={onGoalChange}
                        showMissing={missingAreaIds.includes(area.id)}
                    />
                ) : (
                    <span className={classes.muted}>{conditionText(area, values)}</span>
                ),
        },
    ]

    return (
        <>
            {showWarning && (
                <div ref={noticeRef} className={classes.missingNotice}>
                    <NoticeBox
                        warning
                        title={
                            hasWrongGoals
                                ? 'Fix the goals marked in red before finishing'
                                : `Fill in ${missingCount === 1 ? '1 field' : `${missingCount} fields`} before finishing`
                        }
                    />
                </div>
            )}
            <div className={`${classes.list} ${classes.comparison}`}>
                <Table
                    columns={goalColumns}
                    rows={AREAS}
                    rowKey={(area) => area.id}
                    emptyMessage="No inspection areas to set goals for."
                    columnGroups={[
                        { key: 'current-group', label: 'This Inspection', colSpan: 4 },
                        { key: 'goals-group', label: 'Goals', colSpan: 3, className: classes.separator },
                    ]}
                />
                {/* The same place as Reset inspection on the Inspection tab.
                    onReset is null when no switch is on. */}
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
                    <Button primary disabled={saving} onClick={onFinish}>Finish inspection</Button>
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
