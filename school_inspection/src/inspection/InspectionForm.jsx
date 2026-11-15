import React, { useState } from 'react'
import { SegmentedControl } from '@dhis2/ui'
import { GoalsStep } from './components/InspectionForm/GoalsStep'
import { InspectionStep } from './components/InspectionForm/InspectionStep'
import { ReviewStep } from './components/InspectionForm/ReviewStep'
import { ConfirmationModal } from './components/shared/ConfirmationModal'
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
    // Goals are made when the Goals tab is first opened, see openTab
    const [goals, setGoals] = useState(null)
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

    // values is either the area itself or its goal, since both have count, present and condition
    function isInvalid(area, values) {
        if (area.usesCount && !isValidCount(values.count)) {
            return true
        }
        return Boolean(area.conditionSuffix && values.present && conditionCountError(values.condition, values.count))
    }

    const hasInvalidCounts = areas.some((area) => isInvalid(area, area))
    const hasInvalidGoals = goals !== null
        && goals.some((goal) => isInvalid(areas.find((area) => area.id === goal.id), goal))

    // Review and Priority Areas are locked while a count is invalid
    const tabs = [
        { label: 'Inspection', value: 'inspection' },
        { label: 'Review', value: 'review', disabled: hasInvalidCounts },
        { label: 'Priority Areas', value: 'priority', disabled: hasInvalidCounts },
    ]

    // The first time the Goals tab opens, the goals start as a copy of this inspection's values.
    // After that they are the inspector's own, so later changes to the inspection don't overwrite them.
    function openTab(tab) {
        if (tab === 'priority' && goals === null) {
            setGoals(areas.map((area) => ({
                id: area.id,
                present: area.present,
                count: area.count,
                condition: area.condition,
            })))
        }
        setActiveTab(tab)
    }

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

    // Asks first if there are changes that would be lost
    function handleCancel() {
        if (hasUnsavedChanges) {
            setIsCancelModalOpen(true)
        } else {
            onCancel()
        }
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
                    onChange={({ value }) => openTab(value)}
                />
            </div>

            {/* Only the active step is shown, so its filter and page reset when switching tabs */}
            {activeTab === 'inspection' && (
                <InspectionStep
                    areas={areas}
                    hasInvalidCounts={hasInvalidCounts}
                    onAreaChange={updateArea}
                    onCancel={handleCancel}
                    onReview={() => openTab('review')}
                />
            )}
            {activeTab === 'review' && (
                <ReviewStep
                    areas={areas}
                    previousAreas={previousAreas}
                    onBack={() => openTab('inspection')}
                    onSave={handleSave}
                    onSetGoals={() => openTab('priority')}
                />
            )}
            {activeTab === 'priority' && (
                <GoalsStep
                    areas={areas}
                    goals={goals}
                    hasInvalidGoals={hasInvalidGoals}
                    onGoalChange={updateGoal}
                    onPreview={() => openTab('review')}
                    onSave={handleSaveGoals}
                    onFinish={handleFinish}
                />
            )}

            {isCancelModalOpen && (
                <ConfirmationModal
                    title="Discard changes?"
                    message="Your changes to this inspection will be lost."
                    confirmLabel="Discard"
                    onConfirm={onCancel}
                    onCancel={() => setIsCancelModalOpen(false)}
                />
            )}
        </div>
    )
}
