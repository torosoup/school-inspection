import { isValidCondition } from '../../../api/constants'
import { CLEAN_TEXT, hasData, isPresent } from './areas'

// A dash and not "✓", so a ✓ in the Improved? column only means improved
const NO_CHANGE = { label: 'No change', symbol: '—', status: 'unchanged' }

// Compares one area in this inspection with the previous one
export function getDifference(area, values, previousValues) {
    if (!hasData(area, previousValues)) {
        return { label: 'No previous data', symbol: '—', status: 'neutral' }
    }

    const wasPresent = isPresent(area, previousValues)
    const present = isPresent(area, values)

    if (wasPresent && !present) {
        return { label: 'No longer present', symbol: '⚠', status: 'attention' }
    }
    if (!wasPresent && present) {
        return { label: 'Now present', symbol: '✓', status: 'improved' }
    }
    if (area.count && Number(values[area.count]) < Number(previousValues[area.count])) {
        return { label: 'Count decreased', symbol: '×', status: 'decreased' }
    }
    // Neither is present, so there is no condition to compare
    if (!present) {
        return NO_CHANGE
    }

    // A clean count (like clean classrooms) is compared as numbers
    if (area.cleanCount) {
        const current = Number(values[area.cleanCount])
        const previous = Number(previousValues[area.cleanCount])
        if (current < previous) {
            return { label: `Fewer ${CLEAN_TEXT}`, symbol: '⚠', status: 'attention' }
        }
        if (current > previous) {
            return { label: `More ${CLEAN_TEXT}`, symbol: '✓', status: 'improved' }
        }
        return NO_CHANGE
    }

    // Conditions are 1–4, and higher is better
    const current = values[area.condition]
    const previous = previousValues[area.condition]
    if (isValidCondition(current) && isValidCondition(previous)) {
        if (current > previous) {
            return { label: 'Condition improved', symbol: '✓', status: 'improved' }
        }
        if (current < previous) {
            return { label: 'Condition needs attention', symbol: '⚠', status: 'attention' }
        }
    }

    return NO_CHANGE
}
