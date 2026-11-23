import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import {
    Button,
    ButtonStrip,
    Checkbox,
    InputField,
    Modal,
    ModalActions,
    ModalContent,
    ModalTitle,
    NoticeBox,
} from '@dhis2/ui'
import { DISTRICT } from '../../../api/constants'
import { useComments } from '../../../api/dataStore/comments'
import { useGoals } from '../../../api/dataStore/goals'
import { INSPECTION_TYPE_LABELS } from '../../../api/dataStore/inspectionTypes'
import { useReportReceipts } from '../../../api/dataStore/reportReceipts'
import { useInspections } from '../../../api/inspections'
import { Table } from '../../../inspection/components/shared/Table'
import { AREAS } from '../../../inspection/components/InspectionForm/areas'
import { conditionText, presenceText } from '../../../inspection/components/InspectionForm/conditionText'
import { longDate, today } from '../../../inspection/dates'
import { ResultCards } from '../ResultCards'
import classes from './HeadTeacherReport.module.css'

// The report the inspector goes through with the head teacher: the answers, comments and goals of one inspection,
// then its analytics. Head teachers don't use the app, so the inspector records here that the head teacher received it.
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

    // forPrint is the copy for paper: every over-time chart, and no confirmation form
    function renderContent(forPrint) {
        if (error) {
            return <p>Could not load the report: {error.message}</p>
        }
        if (loading) {
            return <p>Loading...</p>
        }

        const values = inspection.values
        const comments = getComments(inspection.id)
        const goals = getGoals(inspection.id)

        // The same helpers as the Review and Goals tabs, so the report reads the same way
        const columns = [
            { key: 'name', label: 'Area' },
            { key: 'presence', label: 'Present/Count', render: (area) => presenceText(area, values) },
            { key: 'condition', label: 'Condition', render: (area) => conditionText(area, values) },
            { key: 'comment', label: 'Comments', render: (area) => comments[area.id] || '—' },
        ]
        if (goals) {
            columns.push(
                {
                    key: 'goalPresence',
                    label: 'Present/Count',
                    className: classes.separator,
                    render: (area) => presenceText(area, goals),
                },
                { key: 'goalCondition', label: 'Condition', render: (area) => conditionText(area, goals) },
            )
        }

        return (
            <>
                <p className={classes.details}>
                    <strong>School:</strong> {schoolName} | <strong>District:</strong> {DISTRICT.name}
                    <br />
                    <strong>Inspection:</strong> {INSPECTION_TYPE_LABELS[inspection.type]},{' '}
                    {longDate(inspection.date)} {inspection.time}
                </p>
                <h3 className={classes.sectionTitle}>Inspection and goals</h3>
                <Table
                    columns={columns}
                    rows={AREAS}
                    rowKey={(area) => area.id}
                    columnGroups={
                        goals
                            ? [
                                { key: 'results', label: 'This Inspection', colSpan: 4 },
                                {
                                    key: 'goals',
                                    label: 'Goals for Next Inspection',
                                    colSpan: 2,
                                    className: classes.separator,
                                },
                            ]
                            : undefined
                    }
                />
                {!goals && <p>No goals were set for this inspection.</p>}
                <h3 className={classes.sectionTitle}>Results</h3>
                <ResultCards
                    inspections={inspections}
                    inspection={inspection}
                    getGoals={getGoals}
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
                <ModalTitle>Inspection report for the head teacher</ModalTitle>
                <ModalContent>{renderContent(false)}</ModalContent>
                <ModalActions>
                    <ButtonStrip end>
                        <Button secondary onClick={onClose}>Close</Button>
                        <Button secondary disabled={!canPrint} onClick={() => window.print()}>
                            Print
                        </Button>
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
                    <h2 className={classes.printTitle}>Inspection report</h2>
                    {renderContent(true)}
                </div>,
                document.body
            )}
        </>
    )
}
