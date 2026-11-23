import React, { useState } from 'react'
import { NoticeBox, SegmentedControl } from '@dhis2/ui'
import { DE, DISTRICT, isValidCondition } from '../api/constants'
import { useComments } from '../api/dataStore/comments'
import { useGoals } from '../api/dataStore/goals'
import { INSPECTION_TYPE_LABELS } from '../api/dataStore/inspectionTypes'
import { useSaveInspection } from '../api/events'
import { latestCompleted, useInspections } from '../api/inspections'
import { useSchools } from '../api/schools'
import { AREAS, isPresent, valuesToSave } from './components/InspectionForm/areas'
import { GoalsTab } from './components/InspectionForm/GoalsTab'
import { InspectionTab } from './components/InspectionForm/InspectionTab'
import { ReviewTab } from './components/InspectionForm/ReviewTab'
import { FinishedModal } from './components/InspectionForm/FinishedModal'
import { ConfirmationModal } from './components/shared/ConfirmationModal'
import { conditionCountError, isValidCount } from './components/InspectionForm/validation'
import classes from './InspectionForm.module.css'

// Loads the data the form needs, then shows the form.
// The form's state is made in InspectionFormContent, because useState only uses its
// starting value on the first render, so the data must be loaded before that.
export function InspectionForm({ inspection, onCancel, onFinish, onOpenReport }) {
    const {
        inspections,
        loading: inspectionsLoading,
        error: inspectionsError,
        refetch: refetchInspections,
    } = useInspections()
    const { schools, loading: schoolsLoading, error: schoolsError } = useSchools()
    const {
        getComments,
        saveComments,
        loading: commentsLoading,
        error: commentsError,
        saving: commentsSaving,
        saveError: commentsSaveError,
    } = useComments()
    const {
        getGoals,
        saveGoals,
        loading: goalsLoading,
        error: goalsError,
        saving: goalsSaving,
        saveError: goalsSaveError,
    } = useGoals()
    const { saveInspection, saving: inspectionSaving, saveError: inspectionSaveError } = useSaveInspection()

    const saving = inspectionSaving || commentsSaving || goalsSaving
    const saveError = inspectionSaveError || commentsSaveError || goalsSaveError

    const error = inspectionsError || schoolsError || commentsError || goalsError
    if (error) {
        return <p>Could not load data: {error.message}</p>
    }
    if (inspectionsLoading || schoolsLoading || commentsLoading || goalsLoading) {
        return <p>Loading...</p>
    }

    const school = schools.find((s) => s.id === inspection.schoolId)
    // The school's newest completed inspection, not counting this one
    const otherInspections = inspections.filter((i) => i.id !== inspection.id)
    const previousInspection = latestCompleted(otherInspections, inspection.schoolId)

    // Saves the answers on the DHIS2 event, and the comments and goals in the dataStore.
    // If a save fails, the promise never finishes and saveError says what went wrong.
    async function save(status, values, comments, goals) {
        await saveInspection(inspection, valuesToSave(values), status)
        await saveComments(inspection.id, comments)
        if (goals !== null) {
            await saveGoals(inspection.id, goals)
        }
        // Loads the list again, so the report after finishing shows the saved answers, not the old ones
        if (status === 'COMPLETED') {
            await refetchInspections()
        }
    }

    return (
        <InspectionFormContent
            inspection={inspection}
            school={school}
            previousValues={previousInspection?.values ?? {}}
            initialComments={getComments(inspection.id)}
            previousComments={previousInspection ? getComments(previousInspection.id) : {}}
            initialGoals={getGoals(inspection.id)}
            saving={saving}
            saveError={saveError}
            onSave={save}
            onCancel={onCancel}
            onFinish={onFinish}
            onOpenReport={onOpenReport}
        />
    )
}

// Counts start at 0 when the inspection has no answer yet. Real answers replace the 0s.
const STARTING_COUNTS = {
    [DE.classroomsTotal]: 0,
    [DE.classroomsClean]: 0,
    [DE.toilets]: 0,
}

// values is the inspection's values or the goals, since both have the shape { [data element id]: value }
function isInvalid(area, values) {
    if (area.count && !isValidCount(values[area.count])) {
        return true
    }
    // A present area must have a condition
    if (area.condition && isPresent(area, values) && !isValidCondition(values[area.condition])) {
        return true
    }
    return Boolean(
        area.cleanCount
        && isPresent(area, values)
        && conditionCountError(values[area.cleanCount], values[area.count])
    )
}

function InspectionFormContent({
    inspection,
    school,
    previousValues,
    initialComments,
    previousComments,
    initialGoals,
    saving,
    saveError,
    onSave,
    onCancel,
    onFinish,
    onOpenReport,
}) {
    const [activeTab, setActiveTab] = useState('inspection')
    const [values, setValues] = useState({ ...STARTING_COUNTS, ...inspection.values })
    // { [area id]: text }
    const [comments, setComments] = useState(initialComments)
    // null until goals are saved or the Goals tab is first opened, see openTab
    const [goals, setGoals] = useState(initialGoals)
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
    const [isCopyModalOpen, setIsCopyModalOpen] = useState(false)
    const [isFinishedModalOpen, setIsFinishedModalOpen] = useState(false)
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

    const hasInvalidAreas = AREAS.some((area) => isInvalid(area, values))
    const hasInvalidGoals = goals !== null && AREAS.some((area) => isInvalid(area, goals))

    // Review and Goals are locked while a count is invalid
    const tabs = [
        { label: 'Inspection', value: 'inspection' },
        { label: 'Review', value: 'review', disabled: hasInvalidAreas },
        { label: 'Goals', value: 'goals', disabled: hasInvalidAreas },
    ]

    // The first time the Goals tab opens, the goals start as a copy of this inspection's values.
    // After that they are the inspector's own, so later changes to the inspection don't overwrite them.
    function openTab(tab) {
        if (tab === 'goals' && goals === null) {
            setGoals({ ...values })
        }
        setActiveTab(tab)
    }

    function updateValue(dataElementId, value) {
        setHasUnsavedChanges(true)
        setValues((prev) => ({ ...prev, [dataElementId]: value }))
    }

    // Copying is only offered when the school has a completed inspection to copy from
    const hasPreviousInspection = Object.keys(previousValues).length > 0

    // Fills in the answers from the school's last completed inspection. Comments aren't copied,
    // since they describe what the inspector saw that day.
    function copyPreviousAnswers() {
        setHasUnsavedChanges(true)
        setValues((prev) => ({ ...prev, ...previousValues }))
    }

    // True if copying would replace an answer the inspector has given.
    // Empty fields and the starting 0s of the counts aren't answers.
    function wouldOverwrite() {
        return Object.keys(previousValues).some((id) => {
            const current = values[id]
            if (current === undefined || current === '') {
                return false
            }
            if (id in STARTING_COUNTS && Number(current) === 0) {
                return false
            }
            // As text, since a count typed in the form can be "4" while DHIS2 gives 4
            return String(current) !== String(previousValues[id])
        })
    }

    // Asks first if answers would be replaced
    function handleCopyPrevious() {
        if (wouldOverwrite()) {
            setIsCopyModalOpen(true)
        } else {
            copyPreviousAnswers()
        }
    }

    function updateComment(areaId, text) {
        setHasUnsavedChanges(true)
        setComments((prev) => ({ ...prev, [areaId]: text }))
    }

    function updateGoal(dataElementId, value) {
        setHasUnsavedChanges(true)
        setGoals((prev) => ({ ...prev, [dataElementId]: value }))
    }

    // Saves a draft. It shows under Unfinished in the overview.
    async function handleSave() {
        await onSave('ACTIVE', values, comments, goals)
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

    // Saves the inspection as completed, then shows the "Inspection completed!" popup
    async function handleFinish() {
        await onSave('COMPLETED', values, comments, goals)
        setHasUnsavedChanges(false)
        setIsFinishedModalOpen(true)
    }

    return (
        <div>
            <h1 className={classes.title}>
                {activeTab === 'review'
                    ? 'Review and Compare Inspections'
                    : activeTab === 'goals'
                        ? 'Set Goals for Next Inspection'
                        : `${INSPECTION_TYPE_LABELS[inspection.type]} Inspection`}
            </h1>
            <p className={classes.subtitle}>
                <strong>School:</strong> {school?.name} | <strong>District:</strong> {DISTRICT.name}
                {' | '}{hasUnsavedChanges ? 'Unsaved changes' : 'All current changes saved'}
            </p>

            <div className={classes.tabs}>
                <SegmentedControl
                    ariaLabel="Inspection form"
                    options={tabs}
                    selected={activeTab}
                    onChange={({ value }) => openTab(value)}
                />
            </div>

            {saveError && (
                <div className={classes.notice}>
                    <NoticeBox error title="Could not save the inspection">
                        {saveError.message}
                    </NoticeBox>
                </div>
            )}

            {/* Only the active tab is shown, so its filter and page reset when switching tabs */}
            {activeTab === 'inspection' && (
                <InspectionTab
                    values={values}
                    comments={comments}
                    hasInvalidAreas={hasInvalidAreas}
                    saving={saving}
                    onValueChange={updateValue}
                    onCommentChange={updateComment}
                    onCopyPrevious={hasPreviousInspection ? handleCopyPrevious : null}
                    onCancel={handleCancel}
                    onSave={handleSave}
                    onReview={() => openTab('review')}
                />
            )}
            {activeTab === 'review' && (
                <ReviewTab
                    values={values}
                    previousValues={previousValues}
                    comments={comments}
                    previousComments={previousComments}
                    saving={saving}
                    onBack={() => openTab('inspection')}
                    onSave={handleSave}
                    onSetGoals={() => openTab('goals')}
                />
            )}
            {activeTab === 'goals' && (
                <GoalsTab
                    values={values}
                    comments={comments}
                    goals={goals}
                    hasInvalidGoals={hasInvalidGoals}
                    saving={saving}
                    onGoalChange={updateGoal}
                    onBack={() => openTab('review')}
                    onSave={handleSave}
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

            {isCopyModalOpen && (
                <ConfirmationModal
                    title="Replace your answers?"
                    message="Some of your answers are different from the last inspection. Copying replaces them with the answers from the last inspection."
                    confirmLabel="Replace answers"
                    cancelLabel="Keep my answers"
                    onConfirm={() => {
                        copyPreviousAnswers()
                        setIsCopyModalOpen(false)
                    }}
                    onCancel={() => setIsCopyModalOpen(false)}
                />
            )}

            {isFinishedModalOpen && (
                <FinishedModal schoolName={school?.name} onBackToOverview={onFinish} onOpenReport={onOpenReport} />
            )}
        </div>
    )
}
