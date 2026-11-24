import React, { useState } from "react";
import { Modal } from "@dhis2/ui";
import { Table } from "../../../components/Table";
import { AREAS } from "../../../inspectionRules/areas";
import { conditionText, presenceText } from "../../../inspectionRules/conditionText";
import { longDate } from "../../../utils/dates";
import classes from "./HistoryModal.module.css";

// One school's completed inspections: the dates on the left, newest first, and the chosen report on the right.
// rows are the school's completed inspections, newest first. startRow is the one shown first.
export function HistoryModal({ schoolName, rows, startRow, getComments, onClose }) {
  const [selectedId, setSelectedId] = useState(startRow.id);
  const selected = rows.find((row) => row.id === selectedId) ?? startRow;
  const values = selected.inspection.values;
  const comments = getComments(selected.id);
  const hasTimeline = rows.length > 1;

  // The same helpers as the Review tab, so the report reads the same way
  const columns = [
    { key: "name", label: "Area" },
    { key: "presence", label: "Present/Count", render: (area) => presenceText(area, values) },
    { key: "condition", label: "Condition", render: (area) => conditionText(area, values) },
    { key: "comment", label: "Comments", render: (area) => comments[area.id] || "—" },
  ];

  return (
    // fluid: as wide as the content, so the report isn't squeezed. Modal adds its own padding and close button.
    <Modal fluid position="middle" onClose={onClose}>
      <div className={classes.content}>
        <div className={classes.head}>
          <h2 className={classes.school}>{schoolName}</h2>
          <p className={classes.inspectionHeading}>
            {selected.type} inspection · {longDate(selected.date)}, {selected.inspection.time}
          </p>
        </div>

        <div className={`${classes.body} ${hasTimeline ? "" : classes.bodySingle}`}>
          {hasTimeline && (
            <nav className={classes.timeline} aria-label="Inspections">
              {rows.map((row, index) => (
                <button
                  key={row.id}
                  type="button"
                  className={`${classes.date} ${row.id === selected.id ? classes.dateSelected : ""}`}
                  aria-current={row.id === selected.id}
                  onClick={() => setSelectedId(row.id)}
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
            <Table columns={columns} rows={AREAS} rowKey={(area) => area.id} />
          </div>
        </div>
      </div>
    </Modal>
  );
}
