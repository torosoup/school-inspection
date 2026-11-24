import React from "react";
import { NoticeBox } from "@dhis2/ui";
import { ConfirmationModal } from "../../../components/ConfirmationModal";
import { daysFromToday, niceDate } from "../../../utils/dates";

// Asks before starting an inspection, in case Start was a misclick.
// A visit that is overdue or planned for another day also gets a note about its date.
export function StartModal({ row, onConfirm, onCancel }) {
  const days = daysFromToday(row.date);
  const question = (
    <p>
      Start the {row.type.toLowerCase()} inspection of <strong>{row.school}</strong>
      {days > 0 ? " today?" : " now?"}
      {days === 0 && ` It is planned for today at ${row.inspection.time}.`}
    </p>
  );

  let note = null;
  if (days < 0) {
    note = (
      <NoticeBox warning title="This visit is overdue">
        It was planned for {niceDate(row.date)}, {-days === 1 ? "1 day" : `${-days} days`} ago.
      </NoticeBox>
    );
  } else if (days > 0) {
    note = (
      <NoticeBox warning title="This visit is planned for another day">
        It is planned for {niceDate(row.date)}, {days === 1 ? "tomorrow" : `in ${days} days`}.
      </NoticeBox>
    );
  }

  return (
    <ConfirmationModal
      title={days > 0 ? "Start this visit early?" : "Start inspection?"}
      message={
        <>
          {question}
          {note}
        </>
      }
      confirmLabel="Start inspection"
      cancelLabel={days > 0 ? `Keep for ${niceDate(row.date)}` : "Cancel"}
      destructive={false}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
