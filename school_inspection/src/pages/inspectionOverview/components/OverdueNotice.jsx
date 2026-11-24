import React, { useState } from "react";
import { Button, NoticeBox } from "@dhis2/ui";
import { InspectionList } from "./InspectionList";
import { niceDate } from "../../../utils/dates";
import classes from "./UpcomingTab.module.css";

// The red header for the overdue list, the same colour as in the Review tab
const OVERDUE_HEADER_COLOR = "#ffd7dc";

// One notice however many visits are overdue. The list opens on demand, oldest first.
export function OverdueNotice({ rows, onStart, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);

  if (rows.length === 0) {
    return null;
  }

  const title = rows.length === 1 ? "1 visit is overdue" : `${rows.length} visits are overdue`;

  return (
    <>
      <NoticeBox error title={title}>
        <div className={classes.noticeRow}>
          <span>
            {rows.length === 1 ? "It was" : "The oldest was"} planned for {niceDate(rows[0].date)}.
          </span>
          <Button small onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? "Hide overdue visits" : "Show overdue visits"}
          </Button>
        </div>
      </NoticeBox>
      {isOpen && (
        <InspectionList
          rows={rows}
          actionLabel="Start inspection"
          actionProps={{ destructive: true }}
          headerColor={OVERDUE_HEADER_COLOR}
          showWhen
          selectable
          onDelete={onDelete}
          onAction={onStart}
        />
      )}
    </>
  );
}
