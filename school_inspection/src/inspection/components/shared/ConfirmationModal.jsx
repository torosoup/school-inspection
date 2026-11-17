import React from "react";
import {
  Button,
  ButtonStrip,
  Modal,
  ModalActions,
  ModalContent,
  ModalTitle,
} from "@dhis2/ui";

export function ConfirmationModal({ title, message, confirmLabel, cancelLabel = "Cancel", onConfirm, onCancel }) {
  return (
    <Modal small position="middle" onClose={onCancel}>
      <ModalTitle>{title}</ModalTitle>
      <ModalContent>{message}</ModalContent>
      <ModalActions>
        <ButtonStrip end>
          <Button secondary onClick={onCancel}>{cancelLabel}</Button>
          <Button destructive onClick={onConfirm}>{confirmLabel}</Button>
        </ButtonStrip>
      </ModalActions>
    </Modal>
  );
}