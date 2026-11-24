import React from "react";
import { NoticeBox } from "@dhis2/ui";
import { ConfirmationModal } from "../../../components/ConfirmationModal";
import classes from "./InspectionList.module.css";

// The warning before deleting. detail can name the inspection, like "Routine inspection · Mon 23 Nov 2026".
export function DeleteInspectionsModal({ count, detail, onConfirm, onCancel }) {
  const title =
    count === 1 ? "Permanently delete 1 inspection?" : `Permanently delete ${count} inspections?`;

  return (
    <ConfirmationModal
      title={title}
      message={
        <>
          {detail && <p className={classes.deleteDetail}>{detail}</p>}
          <NoticeBox warning title="This can't be undone">
            The inspection and all its answers are removed from DHIS2 for everyone. To keep it,
            choose Keep inspection.
          </NoticeBox>
        </>
      }
      confirmLabel="Delete permanently"
      cancelLabel="Keep inspection"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
