import React from "react";
import {
  Button,
  ButtonStrip,
  Modal,
  ModalActions,
  ModalContent,
  ModalTitle,
} from "@dhis2/ui";

export function InspectionDeleteModal({ count, onConfirm, onCancel }) {
  const title =
    count === 1 ? "Delete 1 inspection?" : `Delete ${count} inspections?`;

  return (
    <Modal small position="middle" onClose={onCancel}>
      <ModalTitle>{title}</ModalTitle>
      <ModalContent>You can't undo this.</ModalContent>
      <ModalActions>
        <ButtonStrip end>
          <Button secondary onClick={onCancel}>
            Cancel
          </Button>
          <Button destructive onClick={onConfirm}>
            Delete
          </Button>
        </ButtonStrip>
      </ModalActions>
    </Modal>
  );
}
