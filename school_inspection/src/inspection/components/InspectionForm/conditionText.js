// Shows the condition as text, or '—' when the area is not present
export function conditionText(area) {
    if (!area || !area.present || area.condition === '') {
        return '—'
    }
    if (area.conditionSuffix) {
        return `${area.condition} ${area.conditionSuffix}`
    }
    return area.condition
}
