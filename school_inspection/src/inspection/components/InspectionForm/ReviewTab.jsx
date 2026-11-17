import React, { useState } from 'react'
import { Button, ButtonStrip } from '@dhis2/ui'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { AREAS } from './areas'
import { PAGE_SIZE } from './constants'
import { conditionText, presenceText } from './conditionText'
import { getDifference } from './getDifference'
import classes from './FormTabs.module.css'

// Unchanged and neutral rows have no colour
const DIFFERENCE_COLORS = {
    attention: '#ffd7dc',
    decreased: '#ffedb5',
    improved: '#e0f2ef',
}

export function ReviewTab({ values, previousValues, comments, previousComments, saving, onBack, onSave, onSetGoals }) {
    const [requestedPage, setRequestedPage] = useState(1)

    const pageCount = Math.max(1, Math.ceil(AREAS.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = AREAS.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    // The previous inspection's cells are light grey (DHIS2's grey200), to set the older data apart
    function previousColor() {
        return { backgroundColor: '#f3f5f7' }
    }

    // Only the Difference cell gets the colour of the difference
    function differenceColor(area) {
        const { status } = getDifference(area, values, previousValues)
        return DIFFERENCE_COLORS[status] ? { backgroundColor: DIFFERENCE_COLORS[status] } : {}
    }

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
            render: (area) => presenceText(area, previousValues),
            cellProps: previousColor,
        },
        {
            key: 'previousCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => conditionText(area, previousValues),
            cellProps: previousColor,
        },
        {
            key: 'previousComment',
            label: 'Comments',
            width: '100px',
            render: (area) => previousComments[area.id] || '—',
            cellProps: previousColor,
        },
        {
            key: 'currentPresence',
            label: 'Present/Count',
            width: '90px',
            className: classes.separator,
            render: (area) => presenceText(area, values),
        },
        {
            key: 'currentCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => conditionText(area, values),
        },
        {
            key: 'currentComment',
            label: 'Comments',
            width: '100px',
            render: (area) => comments[area.id] || '—',
        },
        {
            key: 'difference',
            label: 'Difference',
            width: '80px',
            className: classes.separator,
            align: 'center',
            cellAlign: 'center',
            render: (area) => {
                const difference = getDifference(area, values, previousValues)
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
            cellProps: differenceColor,
        },
    ]

    return (
        <>
            <div className={`${classes.list} ${classes.comparison}`}>
                <Table
                    columns={reviewColumns}
                    rows={pageAreas}
                    rowKey={(area) => area.id}
                    emptyMessage="No inspection areas to compare."
                    columnGroups={[
                        { label: 'Previous Inspection', colSpan: 4 },
                        { label: 'This Inspection', colSpan: 3, className: classes.separator },
                        { label: 'Improved?', colSpan: 1, className: classes.separator },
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

            <div className={classes.footer}>
                <ButtonStrip>
                    <Button secondary onClick={onBack}>Back</Button>
                    <Button primary disabled={saving} onClick={onSave}>{saving ? 'Saving...' : 'Save'}</Button>
                    <Button onClick={onSetGoals}>Set Goals for next inspection</Button>
                </ButtonStrip>
            </div>
        </>
    )
}
