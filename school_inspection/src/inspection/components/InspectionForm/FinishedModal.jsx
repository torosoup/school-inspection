import React from 'react'
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle } from '@dhis2/ui'
import classes from './FinishedModal.module.css'

// Shown after an inspection is saved as completed.
// Closing it in any way goes back to the overview, since a completed inspection can't be edited here.
// onOpenReport goes to the overview with the report open, to go through with the head teacher.
export function FinishedModal({ schoolName, onBackToOverview, onOpenReport }) {
    return (
        <Modal small position="middle" onClose={onBackToOverview}>
            <ModalTitle>Inspection completed!</ModalTitle>
            {/* Kept short, so both buttons fit on one line in the small popup */}
            <ModalContent>
                <p className={classes.text}>{schoolName} is saved. Go through the report with the head teacher.</p>
            </ModalContent>
            <ModalActions>
                <ButtonStrip end>
                    <Button secondary onClick={onBackToOverview}>Back to overview</Button>
                    <Button primary onClick={onOpenReport}>Open report</Button>
                </ButtonStrip>
            </ModalActions>
        </Modal>
    )
}
