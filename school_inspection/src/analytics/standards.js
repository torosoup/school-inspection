import { isValidCondition } from '../api/constants'
import { hasData, isPresent } from '../inspection/components/InspectionForm/areas'
import { conditionText } from '../inspection/components/InspectionForm/conditionText'

export const MINIMUM_CONDITION = 3 // Good
export const MINIMUM_CLEAN_SHARE = 80 // % of classrooms clean and secure

// true if the area meets the minimum standard, false if not, null if there is no answer to tell.
// An area that isn't there (no library, 0 toilets) doesn't meet it.
export function meetsStandard(area, values) {
    if (!hasData(area, values)) {
        return null
    }
    if (!isPresent(area, values)) {
        return false
    }
    if (area.cleanCount) {
        const clean = values[area.cleanCount]
        if (clean === undefined || clean === '') {
            return null
        }
        return (clean / values[area.count]) * 100 >= MINIMUM_CLEAN_SHARE
    }
    // An area without a condition, like the anti-bullying policy, only has to be there
    if (!area.condition) {
        return true
    }
    const condition = values[area.condition]
    if (!isValidCondition(condition)) {
        return null
    }
    return condition >= MINIMUM_CONDITION
}

// The area in a few words: "Not present", "Good", "16 clean and secure",
// or "Yes"/"No" for an area without a condition, like the anti-bullying policy
export function areaText(area, values) {
    if (!hasData(area, values)) {
        return '—'
    }
    const hasCondition = area.condition || area.cleanCount
    if (!isPresent(area, values)) {
        return hasCondition ? 'Not present' : 'No'
    }
    return hasCondition ? conditionText(area, values) : 'Yes'
}

// The data elements that hold an area's answers
function fields(area) {
    return [area.available, area.count, area.condition, area.cleanCount].filter(Boolean)
}

// True if the goal asks for something other than how the area was at that inspection.
// A goal that only keeps things as they were isn't counted.
export function goalAsksForChange(area, before, goals) {
    return fields(area).some((field) => goals[field] !== undefined && goals[field] !== before[field])
}

// True if the area now is at least as good as the goal: the same Yes/No, and counts and conditions as high
export function goalReached(area, goals, now) {
    return fields(area).every((field) => {
        const goal = goals[field]
        if (goal === undefined) {
            return true
        }
        if (typeof goal === 'boolean') {
            return now[field] === goal
        }
        return Number(now[field]) >= Number(goal)
    })
}
