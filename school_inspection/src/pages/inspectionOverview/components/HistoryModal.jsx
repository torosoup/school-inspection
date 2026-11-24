import React, { useState } from "react";
import { Button, Modal, NoticeBox } from "@dhis2/ui";
import { InspectionResults } from "../../../components/InspectionResults";
import { DeleteInspectionsModal } from "./DeleteInspectionsModal";
import { longDate } from "../../../utils/dates";
import classes from "./HistoryModal.module.css";

function inspectionTitle(row) {
  return `${row.type} inspection · ${longDate(row.date)}, ${row.inspection.time}`;
}

// One school's completed inspections: the dates on the left, newest first, and the chosen report on the right.
// rows are the school's completed inspections, newest first. startRow is the one shown first.
export function HistoryModal({
  schoolName,
  rows,
  startRow,
  getComments,
  deleteError,
  onDelete,
  onClose,
}) {
  const [selectedId, setSelectedId] = useState(startRow.id);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // The row that was just deleted, for the green message, or null
  const [deletedRow, setDeletedRow] = useState(null);

  const selected = rows.find((row) => row.id === selectedId) ?? rows[0];
  const hasTimeline = rows.length > 1;

  // After the delete, show the next (older) inspection, or close when none are left.
  // If the delete fails, the promise never finishes and deleteError is shown instead.
  async function handleConfirmDelete() {
    const index = rows.indexOf(selected);
    const remaining = rows.filter((row) => row.id !== selected.id);
    setIsDeleteOpen(false);
    setDeleting(true);
    await onDelete([selected.id]);
    setDeleting(false);
    if (remaining.length === 0) {
      onClose();
      return;
    }
    setSelectedId(remaining[Math.min(index, remaining.length - 1)].id);
    setDeletedRow(selected);
  }

  function selectRow(row) {
    setSelectedId(row.id);
    setDeletedRow(null);
  }

  if (!selected) {
    return null;
  }

  return (
    // fluid: as wide as the content, so the report isn't squeezed. Modal adds its own padding and close button.
    <Modal fluid position="middle" onClose={onClose}>
      <div className={classes.content}>
        <div className={classes.head}>
          <h2 className={classes.school}>{schoolName}</h2>
          <p className={classes.inspectionHeading}>{inspectionTitle(selected)}</p>
        </div>

        {deletedRow && (
          <div className={classes.notice}>
            <NoticeBox
              valid
              title={`Deleted the ${deletedRow.type.toLowerCase()} inspection from ${longDate(deletedRow.date)}`}
            />
          </div>
        )}
        {deleteError && (
          <div className={classes.notice}>
            <NoticeBox error title="Could not delete">
              {deleteError.message}
            </NoticeBox>
          </div>
        )}

        <div className={`${classes.body} ${hasTimeline ? "" : classes.bodySingle}`}>
          {hasTimeline && (
            <nav className={classes.timeline} aria-label="Inspections">
              {rows.map((row, index) => (
                <button
                  key={row.id}
                  type="button"
                  className={`${classes.date} ${row.id === selected.id ? classes.dateSelected : ""}`}
                  aria-current={row.id === selected.id}
                  onClick={() => selectRow(row)}
                >
                  <span className={classes.dateText}>{longDate(row.date)}</span>
                  <span className={classes.dateType}>
                    {row.type}
                    {index === 0 && " · latest"}
                  </span>
                </button>
              ))}
            </nav>
          )}
          {/* key makes the report fade in again when another date is chosen */}
          <div key={selected.id} className={classes.report}>
            <InspectionResults
              values={selected.inspection.values}
              comments={getComments(selected.id)}
            />
          </div>
        </div>

        <div className={classes.footer}>
          <Button
            small
            secondary
            destructive
            disabled={deleting}
            onClick={() => setIsDeleteOpen(true)}
          >
            {deleting ? "Deleting..." : "Delete inspection"}
          </Button>
        </div>
      </div>

      {isDeleteOpen && (
        <DeleteInspectionsModal
          count={1}
          detail={inspectionTitle(selected)}
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteOpen(false)}
        />
      )}
    </Modal>
  );
}
