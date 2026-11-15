export const MAX_COUNT = 999
export const COUNT_ERROR = `Whole number from 0 to ${MAX_COUNT}`

// Counts must be whole numbers from 0 to MAX_COUNT
export function isValidCount(count) {
    return /^\d+$/.test(String(count)) && Number(count) <= MAX_COUNT
}
