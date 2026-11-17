import React from "react";
import { Button, Modal, ModalActions, ModalContent, ModalTitle } from "@dhis2/ui";
import { Table } from "../shared/Table";
import { timeAgo } from "../../dates";
import listClasses from "./InspectionList.module.css";

// All completed inspections of one school, newest first. The list on the Completed tab
// only shows each school's newest one, so it stays short however many a school has.
export function HistoryModal({ schoolName, rows, onView, onClose }) {
  const columns = [
    { key: "type", label: "Type" },
    {
      key: "date",
      label: "Inspection Date",
      render: (row) => (
        <>
          {row.date}{" "}
          {timeAgo(row.date) && <span className={listClasses.when}>({timeAgo(row.date)})</span>}
        </>
      ),
    },
    {
      key: "action",
      label: "",
      cellAlign: "right",
      render: (row) => <Button onClick={() => onView(row)}>View</Button>,
    },
  ];

  return (
    <Modal position="middle" onClose={onClose}>
      <ModalTitle>{schoolName}: inspection history</ModalTitle>
      <ModalContent>
        <p className={listClasses.when}>{rows.length} completed inspections, newest first.</p>
        {/* A long history scrolls here, so the popup never gets taller than the screen */}
        <div className={listClasses.history}>
          <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
        </div>
      </ModalContent>
      <ModalActions>
        <Button primary onClick={onClose}>
          Close
        </Button>
      </ModalActions>
    </Modal>
  );
}
