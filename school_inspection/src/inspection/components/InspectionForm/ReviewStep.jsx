import React, { useState } from 'react'
import { Button, ButtonStrip, Checkbox } from '@dhis2/ui'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { PAGE_SIZE } from './constants'
import { getDifference } from './getDifference'
import classes from './FormSteps.module.css'

export function ReviewStep({ areas, previousAreas, onBack, onSave, onSetGoals }) {
    const [requestedPage, setRequestedPage] = useState(1)

    const pageCount = Math.max(1, Math.ceil(areas.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = areas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    const previousAreasById = new Map(previousAreas.map((area) => [area.id, area]))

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
            render: (area) => {
                const previous = previousAreasById.get(area.id)
                if (!previous) {
                    return '—'
                }
                return previous?.usesCount
                    ? previous.count
                    : <Checkbox checked={Boolean(previous?.present)} disabled aria-label={`Previously present: ${area.name}`} />
            },
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'previousCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => {
                const previous = previousAreasById.get(area.id)
                return (previous?.present && previous.condition) || '—'
            },
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'previousComment',
            label: 'Comments',
            width: '100px',
            render: (area) => previousAreasById.get(area.id)?.comment || '—',
            cellProps: () => ({ backgroundColor: '#e4f2fc' }),
        },
        {
            key: 'currentPresence',
            label: 'Present/Count',
            width: '90px',
            render: (area) => area.usesCount
                ? area.count
                : <Checkbox checked={area.present} disabled aria-label={`Currently present: ${area.name}`} />,
        },
        {
            key: 'currentCondition',
            label: 'Condition',
            width: '130px',
            render: (area) => (area.present && area.condition) || '—',
        },
        {
            key: 'currentComment',
            label: 'Comments',
            width: '100px',
            render: (area) => area.comment || '—',
        },
        {
            key: 'difference',
            label: 'Difference',
            width: '80px',
            align: 'center',
            cellAlign: 'center',
            render: (area) => {
                const difference = getDifference(area, previousAreasById.get(area.id))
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
                const difference = getDifference(area, previousAreasById.get(area.id))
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
                    total={areas.length}
                    onPageChange={setRequestedPage}
                />
            </div>

            <div className={classes.footer}>
                <ButtonStrip>
                    <Button secondary onClick={onBack}>Back</Button>
                    <Button primary onClick={onSave}>Save</Button>
                    <Button onClick={onSetGoals}>Set Goals for next inspection</Button>
                </ButtonStrip>
            </div>
        </>
    )
}
