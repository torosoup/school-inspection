import React, { useState } from 'react'
import { NoticeBox, SegmentedControl } from '@dhis2/ui'
import { areaText, goalAsksForChange, goalReached } from '../analytics/standards'
import { DE, DISTRICT, isValidCondition } from '../api/constants'
import { useComments } from '../api/dataStore/comments'
import { useGoals } from '../api/dataStore/goals'
import { INSPECTION_TYPE_LABELS } from '../api/dataStore/inspectionTypes'
import { useSaveInspection } from '../api/events'
import { latestCompleted, latestRoutine, useInspections } from '../api/inspections'
import { useSchools } from '../api/schools'
import {
    AREAS,
    areaFields,
    isPresent,
    presenceValues,
    valuesForAreas,
    valuesToSave,
} from './components/InspectionForm/areas'
import { GoalsTab } from './components/InspectionForm/GoalsTab'
import { InspectionTab } from './components/InspectionForm/InspectionTab'
import { ReviewTab } from './components/InspectionForm/ReviewTab'
import { FinishedModal } from './components/InspectionForm/FinishedModal'
import { ConfirmationModal } from './components/shared/ConfirmationModal'
import { conditionCountError, isValidCount } from './components/InspectionForm/validation'
import { niceDate } from './dates'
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
    // If the last inspection was a short follow-up, it only has answers for a few areas.
    // The last routine inspection fills in present and count for the rest.
    const lastRoutine = latestRoutine(inspections, inspection)
    const startPresence = {
        ...presenceValues(lastRoutine?.values ?? {}),
        ...presenceValues(previousInspection?.values ?? {}),
    }
    // The newest known answers for every area, for the Goals tab of a follow-up:
    // the last routine inspection's, updated with the previous inspection's
    const lastKnown = {
        values: { ...(lastRoutine?.values ?? {}), ...(previousInspection?.values ?? {}) },
        date: lastRoutine?.date ?? previousInspection?.date,
        fromRoutine: Boolean(lastRoutine),
    }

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
            previousDate={previousInspection?.date}
            previousGoals={previousInspection ? getGoals(previousInspection.id) : null}
            startPresence={startPresence}
            lastKnown={lastKnown}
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

// Counts start at 0 when there is no answer yet, not even from the last inspection.
// The clean count isn't here: like a condition, it starts empty.
const STARTING_COUNTS = {
    [DE.classroomsTotal]: 0,
    [DE.toilets]: 0,
}

// True if a present area still has no condition or clean count.
// An empty field isn't marked red, but it must be filled in before Review and Finish.
function hasEmptyField(area, values) {
    const field = area.condition ?? area.cleanCount
    if (!field || !isPresent(area, values)) {
        return false
    }
    return values[field] === undefined || values[field] === ''
}

// True if two sets of answers are the same. Compared as text, since a count typed in the form
// can be "4" while DHIS2 gives 4, and an empty field counts as no answer.
function sameValues(a, b) {
    return Object.values(DE).every((id) => String(a[id] ?? '') === String(b[id] ?? ''))
}

// The goals as they are shown and saved. A goal whose switch is off is the same as now,
// so it always follows the latest answers. A goal whose switch is on keeps the inspector's own values.
function combineGoals(values, ownGoals, goalAreaIds) {
    const result = { ...values }
    AREAS.forEach((area) => {
        if (goalAreaIds.includes(area.id)) {
            areaFields(area).forEach((field) => {
                result[field] = ownGoals[field]
            })
        }
    })
    return result
}

// What a follow-up's goals start from and are compared with: this follow-up's answers for
// the areas it checked, and the last known answers for the areas it didn't cover
function followUpGoalBase(values, lastKnownValues, checkedAreas) {
    const result = { ...lastKnownValues }
    checkedAreas.forEach((area) => {
        areaFields(area).forEach((field) => {
            result[field] = values[field]
        })
    })
    return result
}

// How many fields of these areas are still empty
function countEmptyFields(values, areas) {
    return areas.filter((area) => hasEmptyField(area, values)).length
}

// True if a field of these areas has a wrong value (marked red), not only an empty one
function hasWrongValues(values, areas) {
    return areas.some((area) => isInvalid(area, values) && !hasEmptyField(area, values))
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
    previousDate,
    previousGoals,
    startPresence,
    lastKnown,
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
    // How a new inspection starts: present and count as last time, everything else empty
    function startValues() {
        return { ...STARTING_COUNTS, ...startPresence }
    }

    // The areas whose goal from the last inspection asked for a change.
    // A follow-up only checks these. Without any, it's a full inspection.
    const previousGoalAreas = previousGoals
        ? AREAS.filter((area) => goalAsksForChange(area, previousValues, previousGoals))
        : []
    const isShortForm = inspection.type === 'FOLLOW_UP' && previousGoalAreas.length > 0
    const inspectedAreas = isShortForm ? previousGoalAreas : AREAS

    const [activeTab, setActiveTab] = useState('inspection')
    // A saved draft's own answers replace the starting values
    const [values, setValues] = useState({ ...startValues(), ...inspection.values })
    // { [area id]: text }
    const [comments, setComments] = useState(initialComments)
    // The inspector's own goal values. null until goals are saved or the Goals tab is first opened, see openTab.
    // Only the areas whose switch is on use them, see combineGoals.
    const [goals, setGoals] = useState(initialGoals)
    // The areas whose "New goal" switch is on. The switches aren't saved, so a reopened draft
    // switches on the areas where the saved goal differs from the answers.
    const [goalAreaIds, setGoalAreaIds] = useState(() => {
        if (initialGoals === null) {
            return []
        }
        const initialValues = { ...startValues(), ...inspection.values }
        return AREAS.filter((area) => goalAsksForChange(area, initialValues, initialGoals)).map((area) => area.id)
    })
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
    const [isResetInspectionOpen, setIsResetInspectionOpen] = useState(false)
    const [isResetGoalsOpen, setIsResetGoalsOpen] = useState(false)
    const [isFinishedModalOpen, setIsFinishedModalOpen] = useState(false)
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
    // How many times Review (or Finish, for the goals) was clicked while something was missing.
    // Each new click scrolls up to the warning again.
    const [missingClicks, setMissingClicks] = useState(0)
    const [missingGoalClicks, setMissingGoalClicks] = useState(0)
    // The areas that were empty at that click. Only these are marked red, so an area
    // that becomes empty later (like a newly ticked one) isn't red until the next click.
    const [missingAreaIds, setMissingAreaIds] = useState([])
    const [missingGoalAreaIds, setMissingGoalAreaIds] = useState([])

    // What the goals start from and are compared with: this inspection's answers.
    // A follow-up's Goals tab also has the areas it didn't cover, with their last known answers.
    const goalBase = isShortForm ? followUpGoalBase(values, lastKnown.values, inspectedAreas) : values

    // The goals as they are shown, or null before the Goals tab is opened
    const shownGoals = goals === null ? null : combineGoals(goalBase, goals, goalAreaIds)

    // The areas whose goals are checked and saved. A follow-up only saves goals for the areas
    // it checked, and for the others whose switch is on.
    const goalAreas = isShortForm
        ? AREAS.filter((area) => inspectedAreas.includes(area) || goalAreaIds.includes(area.id))
        : AREAS
    const goalsToSave = shownGoals === null ? null : valuesForAreas(shownGoals, goalAreas)

    // Reset is only offered when it would change something
    const canResetInspection = !sameValues(values, startValues())
        || Object.values(comments).some((text) => text !== '')
    const canResetGoals = goalAreaIds.length > 0

    // Invalid (empty or wrong) stops Review and Finish. Only wrong values block Save.
    // A follow-up only checks its goal areas, so the other areas don't count.
    const hasInvalidAreas = inspectedAreas.some((area) => isInvalid(area, values))
    const hasInvalidGoals = shownGoals !== null && goalAreas.some((area) => isInvalid(area, shownGoals))

    // The ids of these areas that are empty now
    function emptyAreaIds(answers, areas) {
        return areas.filter((area) => hasEmptyField(area, answers)).map((area) => area.id)
    }

    // In a follow-up: has the area reached last time's goal? 'notChecked' while it isn't filled in.
    function goalStatus(area) {
        if (isInvalid(area, values)) {
            return 'notChecked'
        }
        return goalReached(area, previousGoals, values) ? 'reached' : 'notReached'
    }

    // How many of the areas remembered at the click are still empty
    function stillMissing(ids, answers) {
        return AREAS.filter((area) => ids.includes(area.id) && hasEmptyField(area, answers)).length
    }

    // The tabs are never greyed out. openTab shows what's missing instead.
    const tabs = [
        { label: 'Inspection', value: 'inspection' },
        { label: 'Review', value: 'review' },
        { label: 'Goals', value: 'goals' },
    ]

    // Review and Goals need every field filled in. Otherwise the form stays on the Inspection tab
    // and shows what's missing.
    // The first time the Goals tab opens, the goals start as a copy of this inspection's values.
    function openTab(tab) {
        if (tab !== 'inspection' && hasInvalidAreas) {
            setMissingClicks((count) => count + 1)
            setMissingAreaIds(emptyAreaIds(values, inspectedAreas))
            setActiveTab('inspection')
            return
        }
        if (tab === 'goals' && goals === null) {
            setGoals({ ...goalBase })
        }
        setActiveTab(tab)
    }

    function updateValue(dataElementId, value) {
        setHasUnsavedChanges(true)
        setValues((prev) => ({ ...prev, [dataElementId]: value }))
    }

    function updateComment(areaId, text) {
        setHasUnsavedChanges(true)
        setComments((prev) => ({ ...prev, [areaId]: text }))
    }

    function updateGoal(dataElementId, value) {
        setHasUnsavedChanges(true)
        setGoals((prev) => ({ ...prev, [dataElementId]: value }))
    }

    // Switching on opens the area's goal for editing, starting as the same as now.
    // Switching off makes it the same as now again.
    function toggleGoal(area, on) {
        setHasUnsavedChanges(true)
        if (on) {
            const sameAsNow = {}
            areaFields(area).forEach((field) => {
                sameAsNow[field] = goalBase[field]
            })
            setGoals((prev) => ({ ...prev, ...sameAsNow }))
            setGoalAreaIds((prev) => [...prev, area.id])
        } else {
            setGoalAreaIds((prev) => prev.filter((id) => id !== area.id))
        }
    }

    // Answers and comments go back to how the inspection started. The goals are kept.
    function resetInspection() {
        setHasUnsavedChanges(true)
        setValues(startValues())
        setComments({})
        setMissingClicks(0)
        setMissingAreaIds([])
        setIsResetInspectionOpen(false)
    }

    // Goals go back to a copy of this inspection's answers, like when the Goals tab first opens.
    // Every switch is turned off.
    function resetGoals() {
        setHasUnsavedChanges(true)
        setGoals({ ...goalBase })
        setGoalAreaIds([])
        setMissingGoalClicks(0)
        setMissingGoalAreaIds([])
        setIsResetGoalsOpen(false)
    }

    // Saves a draft. It shows under Unfinished in the overview.
    // A follow-up only saves the answers for the areas it checks, not the filled-in ones for the rest.
    async function handleSave() {
        await onSave('ACTIVE', valuesForAreas(values, inspectedAreas), comments, goalsToSave)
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

    // Saves the inspection as completed, then shows the "Inspection completed!" popup.
    // With empty or wrong goals, nothing is saved and the Goals tab shows what's missing.
    async function handleFinish() {
        if (hasInvalidGoals) {
            setMissingGoalClicks((count) => count + 1)
            setMissingGoalAreaIds(emptyAreaIds(shownGoals, goalAreas))
            return
        }
        await onSave('COMPLETED', valuesForAreas(values, inspectedAreas), comments, goalsToSave)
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

            {/* A follow-up planned before its goals were changed, or from old data, has nothing to check */}
            {activeTab === 'inspection' && inspection.type === 'FOLLOW_UP' && !isShortForm && (
                <div className={classes.notice}>
                    <NoticeBox title="No goals to check, so this is a full inspection" />
                </div>
            )}

            {/* Only the active tab is shown, so its filter and page reset when switching tabs */}
            {activeTab === 'inspection' && (
                <InspectionTab
                    areas={inspectedAreas}
                    followUp={
                        isShortForm
                            ? {
                                date: previousDate,
                                goalText: (area) => areaText(area, previousGoals),
                                goalStatus,
                            }
                            : null
                    }
                    values={values}
                    previousValues={previousValues}
                    previousDate={previousDate}
                    comments={comments}
                    hasWrongValues={hasWrongValues(values, inspectedAreas)}
                    emptyFields={countEmptyFields(values, inspectedAreas)}
                    missingClicks={missingClicks}
                    missingAreaIds={missingAreaIds}
                    missingCount={stillMissing(missingAreaIds, values)}
                    saving={saving}
                    onValueChange={updateValue}
                    onCommentChange={updateComment}
                    onReset={canResetInspection ? () => setIsResetInspectionOpen(true) : null}
                    onCancel={handleCancel}
                    onSave={handleSave}
                    onReview={() => openTab('review')}
                />
            )}
            {activeTab === 'review' && (
                <ReviewTab
                    areas={inspectedAreas}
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
                    values={goalBase}
                    followUp={
                        isShortForm
                            ? { checkedAreas: inspectedAreas, lastKnownDate: lastKnown.date, fromRoutine: lastKnown.fromRoutine }
                            : null
                    }
                    comments={comments}
                    goals={shownGoals}
                    goalAreaIds={goalAreaIds}
                    hasWrongGoals={shownGoals !== null && hasWrongValues(shownGoals, goalAreas)}
                    emptyGoalFields={shownGoals === null ? 0 : countEmptyFields(shownGoals, goalAreas)}
                    missingClicks={missingGoalClicks}
                    missingAreaIds={missingGoalAreaIds}
                    missingCount={shownGoals === null ? 0 : stillMissing(missingGoalAreaIds, shownGoals)}
                    saving={saving}
                    onGoalChange={updateGoal}
                    onToggleGoal={toggleGoal}
                    onReset={canResetGoals ? () => setIsResetGoalsOpen(true) : null}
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

            {isResetInspectionOpen && (
                <ConfirmationModal
                    title="Reset inspection?"
                    message={
                        previousDate
                            ? `All answers and comments go back to how the inspection started. Present and count are filled in from ${niceDate(previousDate)} again.`
                            : 'All answers and comments go back to how the inspection started.'
                    }
                    confirmLabel="Reset"
                    onConfirm={resetInspection}
                    onCancel={() => setIsResetInspectionOpen(false)}
                />
            )}

            {isResetGoalsOpen && (
                <ConfirmationModal
                    title="Reset goals?"
                    message="All goals go back to this inspection's answers, the same as when you first opened Goals."
                    confirmLabel="Reset"
                    onConfirm={resetGoals}
                    onCancel={() => setIsResetGoalsOpen(false)}
                />
            )}

            {isFinishedModalOpen && (
                <FinishedModal schoolName={school?.name} onBackToOverview={onFinish} onOpenReport={onOpenReport} />
            )}
        </div>
    )
}
