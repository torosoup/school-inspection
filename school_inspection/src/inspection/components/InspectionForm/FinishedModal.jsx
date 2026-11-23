import React from 'react'
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle } from '@dhis2/ui'

// Shown after an inspection is saved as completed.
// Closing it in any way goes back to the overview, since a completed inspection can't be edited here.
// onOpenReport goes to the overview with the report open, to go through with the head teacher.
export function FinishedModal({ schoolName, onBackToOverview, onOpenReport }) {
    return (
        <Modal small position="middle" onClose={onBackToOverview}>
            <ModalTitle>Inspection completed!</ModalTitle>
            <ModalContent>
                The inspection of {schoolName} is saved. Go through the report with the head teacher
                before you leave.
            </ModalContent>
            <ModalActions>
                <ButtonStrip end>
                    <Button secondary onClick={onBackToOverview}>Back to inspection overview</Button>
                    <Button primary onClick={onOpenReport}>Go through the report with head teacher</Button>
                </ButtonStrip>
            </ModalActions>
        </Modal>
    )
}
