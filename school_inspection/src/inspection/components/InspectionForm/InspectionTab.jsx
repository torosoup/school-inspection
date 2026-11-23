import React, { useEffect, useRef, useState } from 'react'
import { Button, ButtonStrip, colors, IconCheckmark16, IconCross16, Input, NoticeBox } from '@dhis2/ui'
import { Filter } from '../shared/Filter'
import { Table } from '../shared/Table'
import { Toolbar } from '../shared/Toolbar'
import { longDate, niceDate } from '../../dates'
import { hasData } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { fieldsLeftText } from './validation'
import classes from './FormTabs.module.css'

const AREA_TYPES = ['All', 'Facilities', 'Safety', 'Learning']

// The goal status in a follow-up, see goalStatus in InspectionForm
const STATUS_LABELS = {
    notChecked: 'Not checked',
    reached: 'Reached',
    notReached: 'Not reached',
}

// areas are the areas to inspect: all of them, or only the goal areas in a follow-up.
// followUp is null for a full inspection. In a follow-up it's { date, goalText(area), goalStatus(area) }:
// the date of the inspection that set the goals, and each area's goal and whether it's reached.
// previousValues and previousDate are from the school's last completed inspection, or {} and undefined.
// hasWrongValues (red fields) locks Save. emptyFields is how many are left.
// missingClicks counts the clicks on Review while something was missing. missingAreaIds are the areas
// that were empty at that click, and missingCount is how many of them are still empty (see InspectionForm).
export function InspectionTab({
    areas,
    followUp,
    values,
    previousValues,
    previousDate,
    comments,
    hasWrongValues,
    emptyFields,
    missingClicks,
    missingAreaIds,
    missingCount,
    saving,
    onValueChange,
    onCommentChange,
    onReset,
    onCancel,
    onSave,
    onReview,
}) {
    const [typeFilter, setTypeFilter] = useState('All')
    const noticeRef = useRef(null)

    // After Review was clicked too early, the fields empty at that click are red,
    // and a warning shows until they are filled in
    const showWarning = missingClicks > 0 && (hasWrongValues || missingCount > 0)

    // Each click on Review scrolls up to the warning, so the inspector sees it
    useEffect(() => {
        if (missingClicks > 0) {
            noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }, [missingClicks])

    // All areas of the chosen type are shown on one page, so the inspector scrolls instead of paging.
    // A follow-up has only a few areas, so it has no Type filter.
    const visibleAreas = followUp
        ? areas
        : areas.filter((area) => typeFilter === 'All' || area.type === typeFilter)

    // In a follow-up: how many goals are filled in, so their status is known
    const checkedCount = followUp
        ? areas.filter((area) => followUp.goalStatus(area) !== 'notChecked').length
        : 0

    const sameText = previousDate ? `Same as ${niceDate(previousDate)}` : ''

    // True while the Yes/No or count is the same as at the last inspection.
    // Compared as text, since a count typed in the form can be "4" while DHIS2 gives 4.
    function isSameAsBefore(area) {
        const id = area.available ?? area.count
        return hasData(area, previousValues) && String(values[id]) === String(previousValues[id])
    }

    // Only in a follow-up: the goal set last time, and whether it's reached now
    const goalColumn = {
        key: 'goal',
        label: 'Goal',
        render: (area) => <strong className={classes.goalText}>{followUp.goalText(area)}</strong>,
    }
    const statusColumn = {
        key: 'goalStatus',
        label: 'Goal status',
        width: '120px',
        // The same icons as the Summary and Threshold cards. Not checked is grey text only.
        render: (area) => {
            const status = followUp.goalStatus(area)
            return (
                <span className={classes.status}>
                    {status === 'reached' && <IconCheckmark16 color={colors.green600} />}
                    {status === 'notReached' && <IconCross16 color={colors.red600} />}
                    <span className={status === 'notChecked' ? classes.muted : undefined}>
                        {STATUS_LABELS[status]}
                    </span>
                </span>
            )
        },
    }

    const columns = [
        { key: 'name', label: 'Area' },
        ...(followUp ? [goalColumn] : []),
        {
            key: 'presence',
            label: 'Present/ Count',
            width: '140px',
            render: (area) => (
                <span className={classes.presence}>
                    <PresenceInput area={area} values={values} onChange={onValueChange} />
                    {isSameAsBefore(area) && (
                        <span className={classes.star} role="img" aria-label={sameText} title={sameText}>*</span>
                    )}
                </span>
            ),
        },
        {
            key: 'condition',
            label: 'Condition',
            // Wide enough for the dropdown, its error icon and "Needs improvement"
            width: '210px',
            render: (area) => (
                <ConditionInput
                    area={area}
                    values={values}
                    onChange={onValueChange}
                    showMissing={missingAreaIds.includes(area.id)}
                />
            ),
        },
        ...(followUp ? [statusColumn] : []),
        {
            key: 'comment',
            label: 'Comments',
            render: (area) => (
                <Input
                    dense
                    placeholder="Write comment here"
                    value={comments[area.id] ?? ''}
                    onChange={({ value }) => onCommentChange(area.id, value)}
                />
            ),
        },
    ]

    return (
        <>
            {followUp && (
                <div className={classes.missingNotice}>
                    <NoticeBox
                        title={`This follow-up checks the ${areas.length === 1 ? 'goal' : `${areas.length} goals`} set at the inspection on ${longDate(followUp.date)}`}
                    >
                        {checkedCount} of {areas.length} checked
                    </NoticeBox>
                </div>
            )}
            {showWarning && (
                <div ref={noticeRef} className={classes.missingNotice}>
                    <NoticeBox
                        warning
                        title={
                            hasWrongValues
                                ? 'Fix the fields marked in red before Review'
                                : `Fill in ${missingCount === 1 ? '1 field' : `${missingCount} fields`} before Review`
                        }
                    />
                </div>
            )}
            <div className={classes.list}>
                {!followUp && (
                    <Toolbar>
                        <Filter
                            label="Type"
                            inputWidth="160px"
                            options={AREA_TYPES.map((type) => ({ value: type, label: type }))}
                            selected={typeFilter}
                            onChange={setTypeFilter}
                        />
                    </Toolbar>
                )}
                <Table
                    columns={columns}
                    rows={visibleAreas}
                    rowKey={(area) => area.id}
                    emptyMessage="No inspection areas to show."
                />
                {/* The star's footnote, and Reset next to it so it's there without taking much room.
                    onReset is null when Reset wouldn't change anything. */}
                {(previousDate || onReset) && (
                    <div className={classes.footnote}>
                        {previousDate && <span>* Same as the inspection on {niceDate(previousDate)}</span>}
                        {onReset && (
                            <button type="button" className={classes.textButton} onClick={onReset}>
                                Reset inspection
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className={classes.footer}>
                <ButtonStrip>
                    <Button destructive secondary onClick={onCancel}>Cancel</Button>
                    <Button disabled={hasWrongValues || saving} onClick={onSave}>{saving ? 'Saving...' : 'Save'}</Button>
                    <Button primary onClick={onReview}>Review</Button>
                </ButtonStrip>
            </div>
            {hasWrongValues && (
                <p className={classes.hint}>Fix the fields marked in red to continue.</p>
            )}
            {!hasWrongValues && emptyFields > 0 && (
                <p className={classes.leftHint}>{fieldsLeftText(emptyFields)}</p>
            )}
        </>
    )
}
