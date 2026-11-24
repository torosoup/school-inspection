import React from 'react'
import { Checkbox, InputField, SingleSelectField, SingleSelectOption } from '@dhis2/ui'
import { CONDITION_LABELS, isValidCondition } from '../../../api/constants'
import { CLEAN_TEXT, isPresent } from './areas'
import {
    CONDITION_ERROR,
    conditionCountError,
    COUNT_ERROR,
    isValidCount,
    MAX_COUNT,
    MISSING_CLEAN_ERROR,
} from './validation'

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

// A number input for a clean count, a dropdown for a 1–4 condition, or '—' if the area has neither.
// An empty field is only marked red when showMissing is true, after Review or Finish was clicked too early.
export function ConditionInput({ area, values, onChange, showMissing = false }) {
    const present = isPresent(area, values)

    if (area.cleanCount) {
        const clean = values[area.cleanCount]
        const isEmpty = clean === undefined || clean === ''
        let error
        if (present && isEmpty && showMissing) {
            error = MISSING_CLEAN_ERROR
        } else if (present && !isEmpty) {
            error = conditionCountError(clean, values[area.count])
        }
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
        // A value DHIS2 allows but the form doesn't (like 5) is always red. An empty one only with showMissing.
        const isWrong = present && value !== undefined && !isValidCondition(value)
        const isMissing = present && value === undefined && showMissing
        // The dropdown works with text, and DHIS2 stores numbers
        return (
            <SingleSelectField
                dense
                disabled={!present}
                selected={present && isValidCondition(value) ? String(value) : ''}
                error={isWrong || isMissing}
                validationText={isWrong || isMissing ? CONDITION_ERROR : undefined}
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
