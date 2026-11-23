import React, { useState } from 'react'
import { Button, ButtonStrip, Input } from '@dhis2/ui'
import { Filter } from '../shared/Filter'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { Toolbar } from '../shared/Toolbar'
import { niceDate } from '../../dates'
import { AREAS, hasData } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { PAGE_SIZE } from './constants'
import { fieldsLeftText } from './validation'
import classes from './FormTabs.module.css'

const AREA_TYPES = ['All', 'Facilities', 'Safety', 'Learning']

// previousValues and previousDate are from the school's last completed inspection, or {} and undefined.
// hasInvalidAreas locks Review. hasWrongValues (red fields) also locks Save. emptyFields is how many are left.
export function InspectionTab({
    values,
    previousValues,
    previousDate,
    comments,
    hasInvalidAreas,
    hasWrongValues,
    emptyFields,
    saving,
    onValueChange,
    onCommentChange,
    onReset,
    onCancel,
    onSave,
    onReview,
}) {
    const [typeFilter, setTypeFilter] = useState('All')
    const [requestedPage, setRequestedPage] = useState(1)

    const visibleAreas = AREAS.filter((area) => typeFilter === 'All' || area.type === typeFilter)
    const pageCount = Math.max(1, Math.ceil(visibleAreas.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = visibleAreas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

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
            render: (area) => <ConditionInput area={area} values={values} onChange={onValueChange} />,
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
                <TablePagination
                    page={page}
                    pageCount={pageCount}
                    pageSize={PAGE_SIZE}
                    total={visibleAreas.length}
                    onPageChange={setRequestedPage}
                />
            </div>

            <div className={classes.footer}>
                <ButtonStrip>
                    <Button destructive secondary onClick={onCancel}>Cancel</Button>
                    <Button disabled={hasWrongValues || saving} onClick={onSave}>{saving ? 'Saving...' : 'Save'}</Button>
                    <Button primary disabled={hasInvalidAreas} onClick={onReview}>Review</Button>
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
