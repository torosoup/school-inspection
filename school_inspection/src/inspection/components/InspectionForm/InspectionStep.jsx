import React, { useState } from 'react'
import {
    Button,
    ButtonStrip,
    Checkbox,
    Input,
    InputField,
    SingleSelect,
    SingleSelectOption,
} from '@dhis2/ui'
import { Filter } from '../shared/Filter'
import { Table } from '../shared/Table'
import { TablePagination } from '../shared/TablePagination'
import { Toolbar } from '../shared/Toolbar'
import { CONDITIONS, PAGE_SIZE } from './constants'
import { conditionCountError, COUNT_ERROR, isValidCount, MAX_COUNT } from './validation'
import classes from './FormSteps.module.css'

const AREA_TYPES = ['All', 'Facilities', 'Safety', 'Learning']

export function InspectionStep({ areas, hasInvalidCounts, onAreaChange, onCancel, onReview }) {
    const [typeFilter, setTypeFilter] = useState('All')
    const [requestedPage, setRequestedPage] = useState(1)

    const visibleAreas = areas.filter((area) => typeFilter === 'All' || area.type === typeFilter)
    const pageCount = Math.max(1, Math.ceil(visibleAreas.length / PAGE_SIZE))
    const page = Math.min(requestedPage, pageCount)
    const pageAreas = visibleAreas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const columns = [
        { key: 'name', label: 'Area' },
        {
            key: 'presence',
            label: 'Present/ Count',
            width: '120px',
            render: (area) => area.usesCount ? (
                <InputField
                    dense
                    type="number"
                    min="0"
                    max={MAX_COUNT}
                    value={String(area.count)}
                    error={!isValidCount(area.count)}
                    validationText={isValidCount(area.count) ? undefined : COUNT_ERROR}
                    onChange={({ value }) => onAreaChange(area.id, {
                        count: value,
                        present: isValidCount(value) ? Number(value) > 0 : area.present,
                    })}
                />
            ) : (
                <Checkbox
                    checked={area.present}
                    onChange={({ checked }) => onAreaChange(area.id, { present: checked })}
                />
            ),
        },
        {
            key: 'condition',
            label: 'Condition',
            width: '150px',
            render: (area) => {
                if (area.conditionSuffix) {
                    const error = area.present ? conditionCountError(area.condition, area.count) : undefined
                    return (
                        <InputField
                            dense
                            type="number"
                            min="0"
                            max={area.count}
                            disabled={!area.present}
                            value={area.present ? String(area.condition) : ''}
                            helpText={area.conditionSuffix}
                            error={Boolean(error)}
                            validationText={error}
                            onChange={({ value }) => onAreaChange(area.id, { condition: value })}
                        />
                    )
                }
                return (
                    <SingleSelect
                        dense
                        disabled={!area.present}
                        selected={area.present ? area.condition : ''}
                        onChange={({ selected }) => onAreaChange(area.id, { condition: selected })}
                    >
                        {CONDITIONS.map((condition) => (
                            <SingleSelectOption key={condition} value={condition} label={condition} />
                        ))}
                    </SingleSelect>
                )
            },
        },
        {
            key: 'comment',
            label: 'Comments',
            render: (area) => (
                <Input
                    dense
                    placeholder="Write comment here"
                    value={area.comment}
                    onChange={({ value }) => onAreaChange(area.id, { comment: value })}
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
                    <Button primary disabled={hasInvalidCounts} onClick={onReview}>Review</Button>
                </ButtonStrip>
            </div>
            {hasInvalidCounts && (
                <p className={classes.hint}>Fix the counts marked in red to continue.</p>
            )}
        </>
    )
}
