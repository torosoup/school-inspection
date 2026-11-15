const CONDITION_RANK = {
    Outstanding: 0,
    Good: 1,
    'Needs Improvements': 2,
    Inadequate: 3,
}

export function getDifference(current, previous) {
    if (!previous) {
        return { label: 'No previous data', symbol: '—', status: 'neutral' }
    }

    if (previous.present && !current.present) {
        return { label: 'No longer present', symbol: '⚠', status: 'attention' }
    }
    if (!previous.present && current.present) {
        return { label: 'Now present', symbol: '✓', status: 'improved' }
    }
    if (current.usesCount && previous.usesCount && Number(current.count) < Number(previous.count)) {
        return { label: 'Count decreased', symbol: '×', status: 'decreased' }
    }
    // Neither is present, so there is no condition to compare
    if (!current.present) {
        return { label: 'No change', symbol: '✓', status: 'unchanged' }
    }

    // A count condition (like clean classrooms) is compared as numbers
    if (current.conditionSuffix) {
        if (Number(current.condition) < Number(previous.condition)) {
            return { label: `Fewer ${current.conditionSuffix}`, symbol: '⚠', status: 'attention' }
        }
        if (Number(current.condition) > Number(previous.condition)) {
            return { label: `More ${current.conditionSuffix}`, symbol: '✓', status: 'improved' }
        }
        return { label: 'No change', symbol: '✓', status: 'unchanged' }
    }

    const previousRank = CONDITION_RANK[previous.condition]
    const currentRank = CONDITION_RANK[current.condition]
    if (previousRank !== undefined && currentRank !== undefined) {
        if (currentRank < previousRank) {
            return { label: 'Condition improved', symbol: '✓', status: 'improved' }
        }
        if (currentRank > previousRank) {
            return { label: 'Condition needs attention', symbol: '⚠', status: 'attention' }
        }
    }

    return { label: 'No change', symbol: '✓', status: 'unchanged' }
}
