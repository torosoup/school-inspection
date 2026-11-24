import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import {
    Button,
    ButtonStrip,
    Checkbox,
    colors,
    IconCheckmark16,
    IconCross16,
    InputField,
    Modal,
    ModalActions,
    ModalContent,
    ModalTitle,
    NoticeBox,
} from '@dhis2/ui'
import { DISTRICT, INSPECTION_TYPE_LABELS } from '../../../api/constants'
import { useComments } from '../../../api/inspections/comments'
import { useGoals } from '../../../api/inspections/goals'
import { useReportReceipts } from '../../../api/inspections/reportReceipts'
import { useInspections } from '../../../api/inspections/inspections'
import { knownValues, previousCompleted } from '../../../api/inspections/helpers'
import { areasWithGoals, areaText, goalReached } from '../../standards'
import { GoalsReachedCard } from '../summary/GoalsReachedCard'
import { NewGoalsCard } from '../summary/NewGoalsCard'
import { Table } from '../../../inspection/components/shared/Table'
import { AREAS } from '../../../inspection/components/InspectionForm/areas'
import { conditionText, presenceText } from '../../../inspection/components/InspectionForm/conditionText'
import { longDate, today } from '../../../inspection/dates'
import { ResultCards } from '../ResultCards'
import classes from './HeadTeacherReport.module.css'

// The report the inspector goes through with the head teacher: the answers, comments and goals of one inspection,
// then its analytics. A follow-up's report is only about the goals it checked: were they reached, and what are the new goals.
// Head teachers don't use the app, so the inspector records here that the head teacher received it.
export function HeadTeacherReport({ inspection, schoolName, onClose }) {
    const { inspections, loading: inspectionsLoading, error: inspectionsError } = useInspections()
    const { getComments, loading: commentsLoading, error: commentsError } = useComments()
    const { getGoals, loading: goalsLoading, error: goalsError } = useGoals()
    const {
        getReceipt,
        saveReceipt,
        loading: receiptsLoading,
        error: receiptsError,
        saving,
        saveError,
    } = useReportReceipts()
    const [name, setName] = useState('')
    const [received, setReceived] = useState(false)

    const error = inspectionsError || commentsError || goalsError || receiptsError
    const loading = inspectionsLoading || commentsLoading || goalsLoading || receiptsLoading

    // A follow-up checks the goals from the inspection before it that asked for a change, the same as in the form.
    // Without any, it was a full inspection and gets the normal report.
    const previous = loading || error ? undefined : previousCompleted(inspections, inspection)
    const previousGoals = previous ? getGoals(previous.id) : null
    const checkedAreas =
        inspection.type === 'FOLLOW_UP' && previous ? areasWithGoals(previous.values, previousGoals) : []
    const isFollowUpReport = checkedAreas.length > 0

    async function handleConfirm() {
        await saveReceipt(inspection.id, { name: name.trim(), date: today() })
    }

    // forPrint leaves out the form, since on paper the head teacher hasn't confirmed anything yet
    function renderReceipt(forPrint) {
        const receipt = getReceipt(inspection.id)
        if (receipt) {
            return (
                <NoticeBox valid title={`Received by ${receipt.name}`}>
                    The head teacher received this report on {longDate(receipt.date)}.
                </NoticeBox>
            )
        }
        if (forPrint) {
            return null
        }
        return (
            <div className={classes.confirm}>
                <h3 className={classes.confirmTitle}>Head teacher's confirmation</h3>
                {saveError && (
                    <NoticeBox error title="Could not save the confirmation">
                        {saveError.message}
                    </NoticeBox>
                )}
                <div className={classes.nameField}>
                    <InputField
                        label="Head teacher's name"
                        value={name}
                        onChange={({ value }) => setName(value)}
                    />
                </div>
                <Checkbox
                    label="The head teacher has received this report"
                    checked={received}
                    onChange={({ checked }) => setReceived(checked)}
                />
                <div>
                    <Button primary disabled={!name.trim() || !received || saving} onClick={handleConfirm}>
                        Save confirmation
                    </Button>
                </div>
            </div>
        )
    }

    // A follow-up's report: the same two cards as on the Analytics page (goals reached and new goals),
    // then each goal with its details for the head teacher to read through
    function renderFollowUpContent(forPrint) {
        const values = inspection.values
        const comments = getComments(inspection.id)

        const goalColumns = [
            { key: 'name', label: 'Area' },
            {
                key: 'goal',
                label: 'Goal',
                render: (area) => <strong className={classes.goal}>{areaText(area, previousGoals)}</strong>,
            },
            { key: 'now', label: 'Now', render: (area) => areaText(area, values) },
            {
                key: 'result',
                label: 'Result',
                // The same icons as the Summary and Threshold cards
                render: (area) =>
                    goalReached(area, previousGoals, values) ? (
                        <span className={classes.result}>
                            <IconCheckmark16 color={colors.green600} /> Reached
                        </span>
                    ) : (
                        <span className={classes.result}>
                            <IconCross16 color={colors.red600} /> Not reached
                        </span>
                    ),
            },
            { key: 'comment', label: 'Comment', render: (area) => comments[area.id] || '—' },
        ]

        return (
            <>
                <p className={classes.details}>
                    <strong>School:</strong> {schoolName} | <strong>District:</strong> {DISTRICT.name}
                    <br />
                    <strong>Inspection:</strong> {INSPECTION_TYPE_LABELS[inspection.type]},{' '}
                    {longDate(inspection.date)} {inspection.time}
                    <br />
                    <strong>Checks the goals set at the inspection on:</strong> {longDate(previous.date)}
                </p>
                <div className={classes.cardRow}>
                    <GoalsReachedCard inspection={inspection} previous={previous} previousGoals={previousGoals} />
                    <NewGoalsCard known={knownValues(inspections, inspection)} goals={getGoals(inspection.id)} />
                </div>
                <h3 className={classes.sectionTitle}>Goals from {longDate(previous.date)}</h3>
                <Table columns={goalColumns} rows={checkedAreas} rowKey={(area) => area.id} />
                {renderReceipt(forPrint)}
            </>
        )
    }

    // forPrint is the copy for paper: fixed-width charts, and no confirmation form
    function renderContent(forPrint) {
        if (error) {
            return <p>Could not load the report: {error.message}</p>
        }
        if (loading) {
            return <p>Loading...</p>
        }
        if (isFollowUpReport) {
            return renderFollowUpContent(forPrint)
        }

        const values = inspection.values
        const comments = getComments(inspection.id)

        // The same helpers as the Review tab, so the report reads the same way.
        // The goals for next time are in the New goals card under Results.
        const columns = [
            { key: 'name', label: 'Area' },
            { key: 'presence', label: 'Present/Count', render: (area) => presenceText(area, values) },
            { key: 'condition', label: 'Condition', render: (area) => conditionText(area, values) },
            { key: 'comment', label: 'Comments', render: (area) => comments[area.id] || '—' },
        ]

        return (
            <>
                <p className={classes.details}>
                    <strong>School:</strong> {schoolName} | <strong>District:</strong> {DISTRICT.name}
                    <br />
                    <strong>Inspection:</strong> {INSPECTION_TYPE_LABELS[inspection.type]},{' '}
                    {longDate(inspection.date)} {inspection.time}
                </p>
                <h3 className={classes.sectionTitle}>Inspection</h3>
                <Table columns={columns} rows={AREAS} rowKey={(area) => area.id} />
                <h3 className={classes.sectionTitle}>Results</h3>
                {/* One chart per item, on screen and on paper, the same as the PDF */}
                <ResultCards
                    inspections={inspections}
                    inspection={inspection}
                    getGoals={getGoals}
                    allCharts
                    forPrint={forPrint}
                />
                {renderReceipt(forPrint)}
            </>
        )
    }

    const canPrint = !loading && !error

    return (
        <>
            <Modal large position="middle" onClose={onClose}>
                <ModalTitle>
                    {isFollowUpReport ? 'Follow-up report for the head teacher' : 'Inspection report for the head teacher'}
                </ModalTitle>
                <ModalContent>{renderContent(false)}</ModalContent>
                <ModalActions>
                    <ButtonStrip end>
                        <Button secondary onClick={onClose}>Close</Button>
                        {/* The print dialog can save the report as a PDF, so no extra library is needed */}
                        <Button secondary disabled={!canPrint} onClick={() => window.print()}>
                            Download PDF
                        </Button>
                    </ButtonStrip>
                </ModalActions>
            </Modal>

            {/* A copy of the report for paper, placed outside the app. It's hidden on screen and is the only
                thing printed, so it can run over several pages (the popup would only print one). */}
            {createPortal(
                <div className={classes.printCopy}>
                    <h2 className={classes.printTitle}>{isFollowUpReport ? 'Follow-up report' : 'Inspection report'}</h2>
                    {renderContent(true)}
                </div>,
                document.body
            )}
        </>
    )
}
