// Counts must be whole numbers, 0 or more
export function isValidCount(count) {
    return /^\d+$/.test(String(count))
}
