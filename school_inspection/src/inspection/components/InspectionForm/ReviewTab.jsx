import React, { useState } from 'react'
import { Button, ButtonStrip, Checkbox } from '@dhis2/ui'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { AREAS, hasData } from './areas'
import { PAGE_SIZE } from './constants'
import { conditionText } from './conditionText'
import { getDifference } from './getDifference'
import classes from './FormTabs.module.css'

// A count, or a ticked or unticked checkbox for a Yes/No area
function presenceText(area, values) {
    if (area.count) {
        return values[area.count] ?? '—'
    }
    return <Checkbox checked={values[area.available] === true} disabled aria-label={`Present: ${area.name}`} />
}

export function ReviewTab({ values, previousValues, comments, previousComments, saving, onBack, onSave, onSetGoals }) {
    const [requestedPage, setRequestedPage] = useState(1)

    const pageCount = Math.max(1, Math.ceil(AREAS.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = AREAS.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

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
            render: (area) => hasData(area, previousValues) ? presenceText(area, previousValues) : '—',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'previousCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => conditionText(area, previousValues),
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'previousComment',
            label: 'Comments',
            width: '100px',
            render: (area) => previousComments[area.id] || '—',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentPresence',
            label: 'Present/Count',
            width: '90px',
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
            cellProps: (area) => {
                const difference = getDifference(area, values, previousValues)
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
                        { label: 'This Inspection', colSpan: 3 },
                        { label: 'Improved?', colSpan: 1 },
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
