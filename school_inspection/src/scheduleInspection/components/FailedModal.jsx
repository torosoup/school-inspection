import React from "react";
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle } from "@dhis2/ui";

// Shown when planning failed. Nothing was saved, so the user can try again.
export function FailedModal({ onBack, onClose }) {
    return (
        <Modal position="middle" onClose={onClose}>
            <ModalTitle>Could not plan inspection</ModalTitle>
            <ModalContent>
                <p role="alert">Nothing was saved. Check your connection and try again.</p>
            </ModalContent>
            <ModalActions>
                <ButtonStrip end>
                    <Button primary onClick={onBack}>Back to form</Button>
                </ButtonStrip>
            </ModalActions>
        </Modal>
    );
}
