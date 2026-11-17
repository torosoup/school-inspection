import { CONDITION_LABELS } from '../../../api/constants'
import { CLEAN_TEXT, isPresent } from './areas'

// Shows the count, or "Yes" or "No" for a Yes/No area, or '—' when there is no answer
export function presenceText(area, values) {
    if (area.count) {
        return values[area.count] ?? '—'
    }
    const value = values[area.available]
    if (value === undefined) {
        return '—'
    }
    return value === true ? 'Yes' : 'No'
}

// Shows the condition as text, or '—' when the area is not present or has no condition
export function conditionText(area, values) {
    if (!isPresent(area, values)) {
        return '—'
    }

    if (area.cleanCount) {
        const clean = values[area.cleanCount]
        return clean === undefined || clean === '' ? '—' : `${clean} ${CLEAN_TEXT}`
    }

    const value = values[area.condition]
    if (value === undefined) {
        return '—'
    }
    // DHIS2 allows values outside 1–4, so show them instead of hiding them
    return CONDITION_LABELS[value] ?? `Invalid value (${value})`
}
