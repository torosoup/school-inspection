import React, { useState } from 'react'
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle } from '@dhis2/ui'
import { DISTRICT } from '../../../api/constants'
import { useComments } from '../../../api/dataStore/comments'
import { useGoals } from '../../../api/dataStore/goals'
import { INSPECTION_TYPE_LABELS } from '../../../api/dataStore/inspectionTypes'
import { Table } from '../../../inspection/components/shared/Table'
import { AREAS } from '../../../inspection/components/InspectionForm/areas'
import { conditionText, presenceText } from '../../../inspection/components/InspectionForm/conditionText'
import { longDate } from '../../../inspection/dates'
import classes from './HeadTeacherReport.module.css'

// The report the inspector goes through with the head teacher: the results, comments and goals of one inspection.
export function HeadTeacherReport({ inspection, schoolName, onClose }) {
    const { getComments, loading: commentsLoading, error: commentsError } = useComments()
    const { getGoals, loading: goalsLoading, error: goalsError } = useGoals()
    const [isSendModalOpen, setIsSendModalOpen] = useState(false)

    const error = commentsError || goalsError
    const loading = commentsLoading || goalsLoading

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
                <p className={classes.details}>
                    <strong>School:</strong> {schoolName} | <strong>District:</strong> {DISTRICT.name}
                    <br />
                    <strong>Inspection:</strong> {INSPECTION_TYPE_LABELS[inspection.type]},{' '}
                    {longDate(inspection.date)} {inspection.time}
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
                    <Button secondary onClick={onClose}>Close</Button>
                    <Button secondary disabled={loading || Boolean(error)} onClick={() => window.print()}>
                        Print
                    </Button>
                    <Button primary disabled={loading || Boolean(error)} onClick={() => setIsSendModalOpen(true)}>
                        Send report
                    </Button>
                </ButtonStrip>
            </ModalActions>

            {/* Sending isn't built yet, so the button only says so */}
            {isSendModalOpen && (
                <Modal small position="middle" onClose={() => setIsSendModalOpen(false)}>
                    <ModalTitle>Not available yet</ModalTitle>
                    <ModalContent>
                        Sending the report isn't available yet. Use Print to give the head teacher a copy.
                    </ModalContent>
                    <ModalActions>
                        <Button primary onClick={() => setIsSendModalOpen(false)}>OK</Button>
                    </ModalActions>
                </Modal>
            )}
        </Modal>
    )
}
