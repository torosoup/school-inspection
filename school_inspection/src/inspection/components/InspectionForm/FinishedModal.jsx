import React from 'react'
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle } from '@dhis2/ui'

// Shown after an inspection is saved as completed.
// Closing it in any way goes back to the overview, since a completed inspection can't be edited here.
export function FinishedModal({ schoolName, onBackToOverview }) {
    return (
        <Modal small position="middle" onClose={onBackToOverview}>
            <ModalTitle>Inspection completed!</ModalTitle>
            <ModalContent>
                The inspection of {schoolName} is saved. Go through the results with the head teacher
                before you leave.
            </ModalContent>
            <ModalActions>
                <ButtonStrip end>
                    <Button secondary onClick={onBackToOverview}>Back to inspection overview</Button>
                    {/* TODO: open the results (analytics) for this inspection */}
                    <Button primary onClick={() => {}}>Review results with head teacher</Button>
                </ButtonStrip>
            </ModalActions>
        </Modal>
    )
}
