import React, { useState } from 'react'
import { Button, ButtonStrip, Input } from '@dhis2/ui'
import { Filter } from '../shared/Filter'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { Toolbar } from '../shared/Toolbar'
import { AREAS } from './areas'
import { ConditionInput, PresenceInput } from './AreaInputs'
import { PAGE_SIZE } from './constants'
import classes from './FormTabs.module.css'

const AREA_TYPES = ['All', 'Facilities', 'Safety', 'Learning']

export function InspectionTab({
    values,
    comments,
    hasInvalidAreas,
    saving,
    onValueChange,
    onCommentChange,
    onCopyPrevious,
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

    const columns = [
        { key: 'name', label: 'Area' },
        {
            key: 'presence',
            label: 'Present/ Count',
            width: '120px',
            render: (area) => <PresenceInput area={area} values={values} onChange={onValueChange} />,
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
                    {onCopyPrevious && (
                        <Button small onClick={onCopyPrevious}>
                            Copy answers from last inspection
                        </Button>
                    )}
                </Toolbar>
                <Table
                    columns={columns}
                    rows={pageAreas}
                    rowKey={(area) => area.id}
                    emptyMessage="No inspection areas to show."
                />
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
                    <Button disabled={hasInvalidAreas || saving} onClick={onSave}>{saving ? 'Saving...' : 'Save'}</Button>
                    <Button primary disabled={hasInvalidAreas} onClick={onReview}>Review</Button>
                </ButtonStrip>
            </div>
            {hasInvalidAreas && (
                <p className={classes.hint}>Fix the fields marked in red to continue.</p>
            )}
        </>
    )
}
