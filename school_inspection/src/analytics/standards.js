import { isValidCondition } from '../api/constants'
import { AREAS, hasData, isPresent } from '../inspection/components/InspectionForm/areas'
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

// The area in a few words:
// - counted areas: "none", "16 clean and secure" (classrooms) or "4, Good" (toilets)
// - Yes/No areas: "Not present" or "Good", or "Yes"/"No" for the anti-bullying policy, which has no condition
export function areaText(area, values) {
    if (!hasData(area, values)) {
        return '—'
    }
    if (!isPresent(area, values)) {
        if (area.count) {
            return 'none'
        }
        return area.condition ? 'Not present' : 'No'
    }
    if (area.cleanCount) {
        return conditionText(area, values)
    }
    if (area.count) {
        return `${values[area.count]}, ${conditionText(area, values)}`
    }
    return area.condition ? conditionText(area, values) : 'Yes'
}

// The data elements that matter for a goal. When the goal says the area isn't there (no library,
// 0 classrooms), the form hides its condition and clean count, so only the Yes/No or the count matters.
function goalFields(area, goals) {
    if (!isPresent(area, goals)) {
        return [area.available ?? area.count]
    }
    return [area.available, area.count, area.condition, area.cleanCount].filter(Boolean)
}

// True if the goal asks for something other than how the area was at that inspection.
// A goal that only keeps things as they were isn't counted.
// Compared as text, since a count typed in the form can be "4" while DHIS2 gives 4.
export function goalAsksForChange(area, before, goals) {
    return goalFields(area, goals).some(
        (field) => goals[field] !== undefined && String(goals[field]) !== String(before[field])
    )
}

// True if the area now is at least as good as the goal: the same Yes/No, and counts and conditions as high
export function goalReached(area, goals, now) {
    return goalFields(area, goals).every((field) => {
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

// The areas whose goals ask for a change from these answers, or [] when there are no goals.
// With the last inspection's answers and goals, these are the areas a follow-up checks.
// With the newest known answers and this inspection's goals, these are the new goals.
export function areasWithGoals(values, goals) {
    return goals ? AREAS.filter((area) => goalAsksForChange(area, values, goals)) : []
}
