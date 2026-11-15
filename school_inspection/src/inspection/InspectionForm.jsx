import React, { useState } from 'react'
import { SegmentedControl } from '@dhis2/ui'
import { GoalsStep } from './components/InspectionForm/GoalsStep'
import { InspectionStep } from './components/InspectionForm/InspectionStep'
import { ReviewStep } from './components/InspectionForm/ReviewStep'
import { conditionCountError, isValidCount } from './components/InspectionForm/validation'
import classes from './InspectionForm.module.css'
import { DUMMY_AREAS, DUMMY_PREVIOUS_AREAS, DUMMY_SCHOOL } from './dummyData'

// ---------------------------------------------------------------------------
// Component – intended to be used as an `activePage` in the app navigation.
// Props are optional so the page also works standalone with dummy data.
// ---------------------------------------------------------------------------
export function InspectionForm({
    school,
    inspection,
    initialAreas = DUMMY_AREAS,
    previousAreas = DUMMY_PREVIOUS_AREAS,
    onCancel = () => console.log('Cancel clicked'),
    onReview = (payload) => console.log('Review clicked', payload),
    onSave = (payload) => console.log('Save clicked', payload),
    onFinish = (payload) => console.log('Finish clicked', payload),
}) {
    const [activeTab, setActiveTab] = useState('inspection')
    const [areas, setAreas] = useState(initialAreas)
    const [goals, setGoals] = useState(() => initialAreas.map((area) => ({
        id: area.id,
        present: area.usesCount ? area.count > 0 : area.present,
        count: area.count,
        condition: area.conditionSuffix ? area.count : 'Outstanding',
    })))
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

    // values is either the area itself or its goal, since both have count, present and condition
    function isInvalid(area, values) {
        if (area.usesCount && !isValidCount(values.count)) {
            return true
        }
        return Boolean(area.conditionSuffix && values.present && conditionCountError(values.condition, values.count))
    }

    const hasInvalidCounts = areas.some((area) => isInvalid(area, area))
    const hasInvalidGoals = goals.some((goal) => isInvalid(areas.find((area) => area.id === goal.id), goal))

    // Review and Priority Areas are locked while a count is invalid
    const tabs = [
        { label: 'Inspection', value: 'inspection' },
        { label: 'Review', value: 'review', disabled: hasInvalidCounts },
        { label: 'Priority Areas', value: 'priority', disabled: hasInvalidCounts },
    ]

    const updateArea = (id, changes) => {
        setHasUnsavedChanges(true)
        setAreas((prev) => prev.map((area) => (area.id === id ? { ...area, ...changes } : area)))
    }

    function updateGoal(id, changes) {
        setHasUnsavedChanges(true)
        setGoals((previousGoals) => previousGoals.map((goal) => (
            goal.id === id ? { ...goal, ...changes } : goal
        )))
    }

    const displaySchool = school ?? {
        ...DUMMY_SCHOOL,
        name: inspection?.school ?? DUMMY_SCHOOL.name,
    }

    // Placeholder: later this will build the dataValues array for the DHIS2 event
    const buildDataValues = () =>
        areas.map((a) => ({
            dataElement: a.id,
            value: JSON.stringify({ present: a.present, count: a.count, condition: a.present ? a.condition : '', comment: a.comment }),
        }))

    function handleSave() {
        onReview(buildDataValues())
        setHasUnsavedChanges(false)
    }

    function buildGoalValues() {
        return goals.map((goal) => ({
            areaId: goal.id,
            present: goal.present,
            count: goal.count,
            condition: goal.present ? goal.condition : '',
        }))
    }

    function handleSaveGoals() {
        onSave({ inspection: buildDataValues(), goals: buildGoalValues() })
        setHasUnsavedChanges(false)
    }

    function handleFinish() {
        onFinish({ inspection: buildDataValues(), goals: buildGoalValues() })
        setHasUnsavedChanges(false)
    }

    return (
        <div>
            <h1 className={classes.title}>
                {activeTab === 'review'
                    ? 'Review and Compare Inspections'
                    : activeTab === 'priority'
                        ? 'Set Goals for Next Inspection'
                        : 'Routine Inspection'}
            </h1>
            <p className={classes.subtitle}>
                <strong>School:</strong> {displaySchool.name} | <strong>District:</strong> {displaySchool.district}
                {activeTab !== 'inspection' && (
                    <> | {hasUnsavedChanges ? 'Unsaved changes' : 'All current changes saved'}</>
                )}
            </p>

            <div className={classes.tabs}>
                <SegmentedControl
                    ariaLabel="Inspection form"
                    options={tabs}
                    selected={activeTab}
                    onChange={({ value }) => setActiveTab(value)}
                />
            </div>

            {/* Only the active step is shown, so its filter and page reset when switching tabs */}
            {activeTab === 'inspection' && (
                <InspectionStep
                    areas={areas}
                    hasInvalidCounts={hasInvalidCounts}
                    onAreaChange={updateArea}
                    onCancel={onCancel}
                    onReview={() => setActiveTab('review')}
                />
            )}
            {activeTab === 'review' && (
                <ReviewStep
                    areas={areas}
                    previousAreas={previousAreas}
                    onBack={() => setActiveTab('inspection')}
                    onSave={handleSave}
                    onSetGoals={() => setActiveTab('priority')}
                />
            )}
            {activeTab === 'priority' && (
                <GoalsStep
                    areas={areas}
                    goals={goals}
                    hasInvalidGoals={hasInvalidGoals}
                    onGoalChange={updateGoal}
                    onPreview={() => setActiveTab('review')}
                    onSave={handleSaveGoals}
                    onFinish={handleFinish}
                />
            )}
        </div>
    )
}
