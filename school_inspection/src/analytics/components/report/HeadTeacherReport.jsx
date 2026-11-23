import React, { useState } from 'react'
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle, NoticeBox } from '@dhis2/ui'
import { DISTRICT } from '../../../api/constants'
import { useComments } from '../../../api/dataStore/comments'
import { useGoals } from '../../../api/dataStore/goals'
import { INSPECTION_TYPE_LABELS } from '../../../api/dataStore/inspectionTypes'
import { REPORT_STATUS, useReports } from '../../../api/dataStore/reports'
import { Table } from '../../../inspection/components/shared/Table'
import { AREAS } from '../../../inspection/components/InspectionForm/areas'
import { conditionText, presenceText } from '../../../inspection/components/InspectionForm/conditionText'
import { longDate, today } from '../../../inspection/dates'
import classes from './HeadTeacherReport.module.css'

// What the report's status means, in words
function statusText(report) {
    if (report.status === REPORT_STATUS.APPROVED) {
        return `Approved by the head teacher on ${longDate(report.approvedAt)}`
    }
    if (report.status === REPORT_STATUS.WAITING) {
        return `Sent to the head teacher on ${longDate(report.sentAt)}, waiting for approval`
    }
    return 'Not sent to the head teacher yet'
}

// The report the inspector goes through with the head teacher: the results, comments and goals of one inspection.
export function HeadTeacherReport({ inspection, schoolName, onClose }) {
    const { getComments, loading: commentsLoading, error: commentsError } = useComments()
    const { getGoals, loading: goalsLoading, error: goalsError } = useGoals()
    const { getReport, saveReport, loading: reportsLoading, error: reportsError, saving, saveError } = useReports()
    const [isSentModalOpen, setIsSentModalOpen] = useState(false)

    const error = commentsError || goalsError || reportsError
    const loading = commentsLoading || goalsLoading || reportsLoading
    const report = getReport(inspection.id)

    // The head teacher can't receive the report in the app yet, so it's only marked as sent
    async function handleSend() {
        await saveReport(inspection.id, { status: REPORT_STATUS.WAITING, sentAt: today() })
        setIsSentModalOpen(true)
    }

    // Only for showing the approved state, since the head teacher can't approve in the app yet
    async function handleDeveloperApprove() {
        await saveReport(inspection.id, { ...report, status: REPORT_STATUS.APPROVED, approvedAt: today() })
    }

    function renderContent() {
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
                {saveError && (
                    <NoticeBox error title="Could not save the report status">
                        {saveError.message}
                    </NoticeBox>
                )}
                <p className={classes.details}>
                    <strong>School:</strong> {schoolName} | <strong>District:</strong> {DISTRICT.name}
                    <br />
                    <strong>Inspection:</strong> {INSPECTION_TYPE_LABELS[inspection.type]},{' '}
                    {longDate(inspection.date)} {inspection.time}
                    <br />
                    <strong>Approval:</strong> {statusText(report)}
                    {/* Approval is only set with the developer button, so it's example data */}
                    {report.status === REPORT_STATUS.APPROVED && (
                        <span className={classes.example}> (example data)</span>
                    )}
                </p>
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
            </>
        )
    }

    const canAct = !loading && !error && !saving

    return (
        <Modal large position="middle" onClose={onClose}>
            <ModalTitle>Inspection report for the head teacher</ModalTitle>
            <ModalContent>
                {/* Only this part is printed */}
                <div className={classes.printArea}>
                    <h2 className={classes.printTitle}>Inspection report</h2>
                    {renderContent()}
                </div>
            </ModalContent>
            <ModalActions>
                <ButtonStrip end>
                    {report.status === REPORT_STATUS.WAITING && (
                        <Button small disabled={!canAct} onClick={handleDeveloperApprove}>
                            Developer: mark as approved
                        </Button>
                    )}
                    <Button secondary onClick={onClose}>Close</Button>
                    <Button secondary disabled={loading || Boolean(error)} onClick={() => window.print()}>
                        Print
                    </Button>
                    {/* A report that is already sent can't be sent again */}
                    {report.status === REPORT_STATUS.NOT_SENT && (
                        <Button primary disabled={!canAct} onClick={handleSend}>
                            Send to head teacher for approval
                        </Button>
                    )}
                </ButtonStrip>
            </ModalActions>

            {isSentModalOpen && (
                <Modal small position="middle" onClose={() => setIsSentModalOpen(false)}>
                    <ModalTitle>Report sent</ModalTitle>
                    <ModalContent>
                        The report is now waiting for the head teacher's approval.
                    </ModalContent>
                    <ModalActions>
                        <Button primary onClick={() => setIsSentModalOpen(false)}>OK</Button>
                    </ModalActions>
                </Modal>
            )}
        </Modal>
    )
}
