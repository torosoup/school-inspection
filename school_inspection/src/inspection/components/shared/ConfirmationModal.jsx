import React from "react";
import { Button, ButtonStrip, Modal, ModalActions, ModalContent, ModalTitle } from "@dhis2/ui";

// destructive: a red confirm button, for things like Delete. false gives a blue (primary) one.
export function ConfirmationModal({
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = true,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal small position="middle" onClose={onCancel}>
      <ModalTitle>{title}</ModalTitle>
      <ModalContent>{message}</ModalContent>
      <ModalActions>
        <ButtonStrip end>
          <Button secondary onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button destructive={destructive} primary={!destructive} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </ButtonStrip>
      </ModalActions>
    </Modal>
  );
}
