export const MAX_COUNT = 999
export const COUNT_ERROR = `Whole number from 0 to ${MAX_COUNT}`
export const CONDITION_COUNT_ERROR = "Can't be more than the total"
export const CONDITION_ERROR = 'Choose a condition'
export const MISSING_CLEAN_ERROR = 'Fill in how many are clean and secure'

// Counts must be whole numbers from 0 to MAX_COUNT
export function isValidCount(count) {
    return /^\d+$/.test(String(count)) && Number(count) <= MAX_COUNT
}

// The hint under the form while some fields are still empty
export function fieldsLeftText(count) {
    return count === 1 ? '1 field left to fill in' : `${count} fields left to fill in`
}

// A condition count (like clean classrooms) must be a valid count and not more than the total.
// Returns the error message, or undefined when the value is fine.
export function conditionCountError(condition, total) {
    if (!isValidCount(condition)) {
        return COUNT_ERROR
    }
    if (Number(condition) > Number(total)) {
        return CONDITION_COUNT_ERROR
    }
    return undefined
}
