import React from 'react'
import { Checkbox, InputField, SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import { CONDITION_LABELS, isValidCondition } from '../../../api/constants'
import { CLEAN_TEXT, isPresent } from './areas'
import { CONDITION_ERROR, conditionCountError, COUNT_ERROR, isValidCount, MAX_COUNT } from './validation'

// The inputs for one area, used by both the Inspection tab and the Goals tab.
// onChange gets the data element ID and the new value.

// A checkbox for a Yes/No area, or a number input for an area with a count
export function PresenceInput({ area, values, onChange }) {
    if (area.available) {
        return (
            <Checkbox
                checked={values[area.available] === true}
                aria-label={`Present: ${area.name}`}
                onChange={({ checked }) => onChange(area.available, checked)}
            />
        )
    }

    const count = values[area.count]
    return (
        <InputField
            dense
            type="number"
            min="0"
            max={MAX_COUNT}
            value={String(count ?? '')}
            aria-label={`Count: ${area.name}`}
            error={!isValidCount(count)}
            validationText={isValidCount(count) ? undefined : COUNT_ERROR}
            onChange={({ value }) => onChange(area.count, value)}
        />
    )
}

// A number input for a clean count, a dropdown for a 1–4 condition, or '—' if the area has neither
export function ConditionInput({ area, values, onChange }) {
    const present = isPresent(area, values)

    if (area.cleanCount) {
        const error = present ? conditionCountError(values[area.cleanCount], values[area.count]) : undefined
        return (
            <InputField
                dense
                type="number"
                min="0"
                max={values[area.count]}
                disabled={!present}
                value={present ? String(values[area.cleanCount] ?? '') : ''}
                aria-label={`${CLEAN_TEXT}: ${area.name}`}
                helpText={CLEAN_TEXT}
                error={Boolean(error)}
                validationText={error}
                onChange={({ value }) => onChange(area.cleanCount, value)}
            />
        )
    }

    if (area.condition) {
        const value = values[area.condition]
        // A present area must have a condition
        const isMissing = present && !isValidCondition(value)
        // The dropdown works with text, and DHIS2 stores numbers
        return (
            <SingleSelectField
                dense
                disabled={!present}
                selected={present && isValidCondition(value) ? String(value) : ''}
                error={isMissing}
                validationText={isMissing ? CONDITION_ERROR : undefined}
                onChange={({ selected }) => onChange(area.condition, Number(selected))}
            >
                {Object.entries(CONDITION_LABELS).map(([number, label]) => (
                    <SingleSelectOption key={number} value={number} label={label} />
                ))}
            </SingleSelectField>
        )
    }

    return '—'
}
