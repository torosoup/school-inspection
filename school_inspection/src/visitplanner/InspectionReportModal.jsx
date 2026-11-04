// This page shows a list of schools in the district, and for each school, a list of inspections. The user can select a school to see its inspections, and view the inspection report for completed inspections.

import React from "react";
import {
  Button,
  Checkbox,
  Modal,
  ModalActions,
  ModalContent,
  ModalTitle,
  Table,
  TableBody,
  TableCell,
  TableCellHead,
  TableHead,
  TableRow,
  TableRowHead,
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
        <p className={classes.reportMeta}>
          <strong>School:</strong> {schoolName} | <strong>Date:</strong>{" "}
          {formatDate(date)} | <strong>Time:</strong> {formatTime(date)}
        </p>

        <Table suppressZebraStriping>
          <TableHead>
            <TableRowHead>
              <TableCellHead dense>Area</TableCellHead>
              <TableCellHead dense>Present/Count</TableCellHead>
              <TableCellHead dense>Condition</TableCellHead>
              <TableCellHead dense>Comments</TableCellHead>
            </TableRowHead>
          </TableHead>
          <TableBody>
            {INSPECTION_AREAS.map((area) => {
              const condition = area.condition ? values[area.condition] : null;
              return (
                <TableRow key={area.label}>
                  <TableCell dense className={classes.areaCell}>
                    {area.label}
                  </TableCell>
                  <TableCell dense>
                    <PresentCell value={values[area.present]} />
                  </TableCell>
                  <TableCell dense>
                    {condition ? CONDITION_LABELS[condition] ?? condition : "–"}
                  </TableCell>
                  {/* Programmet har ikke kommentarfelt ennå */}
                  <TableCell dense>–</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ModalContent>
      <ModalActions>
        <Button primary onClick={onClose}>
          Done
        </Button>
      </ModalActions>
    </Modal>
  );
}
