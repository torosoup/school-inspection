import React, { useEffect, useRef, useState } from 'react'
import { Button, ButtonStrip, Input, NoticeBox } from '@dhis2/ui'
import { Filter } from '../shared/Filter'
import { Table } from '../shared/Table'
import { Toolbar } from '../shared/Toolbar'
import { niceDate } from '../../dates'
import { AREAS, hasData } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { fieldsLeftText } from './validation'
import classes from './FormTabs.module.css'

const AREA_TYPES = ['All', 'Facilities', 'Safety', 'Learning']

// previousValues and previousDate are from the school's last completed inspection, or {} and undefined.
// hasWrongValues (red fields) locks Save. emptyFields is how many are left.
// missingClicks counts the clicks on Review while something was missing. missingAreaIds are the areas
// that were empty at that click, and missingCount is how many of them are still empty (see InspectionForm).
export function InspectionTab({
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

    // All areas of the chosen type are shown on one page, so the inspector scrolls instead of paging
    const visibleAreas = AREAS.filter((area) => typeFilter === 'All' || area.type === typeFilter)

    const sameText = previousDate ? `Same as ${niceDate(previousDate)}` : ''

    // True while the Yes/No or count is the same as at the last inspection.
    // Compared as text, since a count typed in the form can be "4" while DHIS2 gives 4.
    function isSameAsBefore(area) {
        const id = area.available ?? area.count
        return hasData(area, previousValues) && String(values[id]) === String(previousValues[id])
    }

    const columns = [
        { key: 'name', label: 'Area' },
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
                <Toolbar>
                    <Filter
                        label="Type"
                        inputWidth="160px"
                        options={AREA_TYPES.map((type) => ({ value: type, label: type }))}
                        selected={typeFilter}
                        onChange={setTypeFilter}
                    />
                </Toolbar>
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
