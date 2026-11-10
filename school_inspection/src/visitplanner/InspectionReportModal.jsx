// This page shows a list of schools in the district, and for each school, a list of inspections. The user can select a school to see its inspections, and view the inspection report for completed inspections.

import React from "react";
import {
  Button,
  Checkbox,
  Modal,
  ModalActions,
  ModalContent,
  ModalTitle,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableColumnHeader,
  DataTableHead,
  DataTableRow,
  DataTableToolbar,
} from "@dhis2/ui";
import classes from "./VisitPlanner.module.css";
import { CONDITION_LABELS, INSPECTION_AREAS } from "./api";
import {formatDate, formatTime} from "./utils.js";

// "Present/Count"-cellen: avkrysning for ja/nei, tall for antall
function PresentCell({ value }) {
  if (value === "true" || value === "false") {
    return <Checkbox checked={value === "true"} disabled dense />;
  }
  return value ?? "-";
}

// Vindu som viser svarene fra én inspeksjon (View-knappen)
export function InspectionReportModal({ inspection, schoolName, onClose }) {
  const { values } = inspection;
  const date = new Date(inspection.date);

  return (
    <Modal large onClose={onClose}>
      <ModalTitle>Inspection</ModalTitle>
      <ModalContent>
        <DataTableToolbar>
          <span>
            <strong>School:</strong> {schoolName} | <strong>Date:</strong>{" "}
            {formatDate(date)} | <strong>Time:</strong> {formatTime(date)}
          </span>
        </DataTableToolbar>
        <DataTable>
          <DataTableHead>
            <DataTableRow>
              <DataTableColumnHeader>Area</DataTableColumnHeader>
              <DataTableColumnHeader>Present/Count</DataTableColumnHeader>
              <DataTableColumnHeader>Condition</DataTableColumnHeader>
              <DataTableColumnHeader>Comments</DataTableColumnHeader>
            </DataTableRow>
          </DataTableHead>
          <DataTableBody>
            {INSPECTION_AREAS.map((area) => {
              const condition = area.condition ? values[area.condition] : null;
              return (
                <DataTableRow key={area.label}>
                  <DataTableCell className={classes.areaCell}>
                    {area.label}
                  </DataTableCell>
                  <DataTableCell>
                    <PresentCell value={values[area.present]} />
                  </DataTableCell>
                  <DataTableCell>
                    {!condition
                      ? "–"
                      : area.conditionSuffix
                        ? `${condition} ${area.conditionSuffix}`
                        : CONDITION_LABELS[condition] ?? condition}
                  </DataTableCell>
                  {/* Programmet har ikke kommentarfelt ennå */}
                  <DataTableCell>-</DataTableCell>
                </DataTableRow>
              );
            })}
          </DataTableBody>
        </DataTable>
      </ModalContent>
      <ModalActions>
        <Button primary onClick={onClose}>
          Done
        </Button>
      </ModalActions>
    </Modal>
  );
}
