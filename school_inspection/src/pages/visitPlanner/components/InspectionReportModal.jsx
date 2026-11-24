// Window that shows the answers from one completed inspection (the View button)

import React from "react";
import {
  Button,
  Checkbox,
  colors,
  IconWarningFilled16,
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
import classes from "../VisitPlanner.module.css";
import { CONDITION_LABELS, DE, isValidCondition } from "../../../api/constants";

// The rows in the report: what is present (or how many), and its condition
const INSPECTION_AREAS = [
  { label: "Computer lab for learners", present: DE.labAvailable, condition: DE.labCondition },
  {
    label: "Electricity supply",
    present: DE.electricityAvailable,
    condition: DE.electricityCondition,
  },
  {
    label: "Handwashing facilities",
    present: DE.handwashingAvailable,
    condition: DE.handwashingCondition,
  },
  { label: "School library", present: DE.libraryAvailable, condition: DE.libraryCondition },
  {
    label: "Classrooms",
    present: DE.classroomsTotal,
    condition: DE.classroomsClean,
    conditionSuffix: "(clean and secure)",
  },
  {
    label: "Clean water to drink for learners",
    present: DE.waterAvailable,
    condition: DE.waterCondition,
  },
  {
    label: "Playground or yard",
    present: DE.playgroundAvailable,
    condition: DE.playgroundCondition,
  },
  { label: "Toilets", present: DE.toilets, condition: DE.toiletsCondition },
  { label: "Anti-bullying policies and intervention for learners", present: DE.antiBullying },
];

// "Present/Count" cell: a checkbox for yes/no, the number for counts
function PresentCell({ value }) {
  if (typeof value === "boolean") {
    return <Checkbox checked={value} disabled dense />;
  }
  return value ?? "–";
}

// "Condition" cell: the 1–4 label, or a count with a suffix (classrooms)
function conditionText(area, value) {
  if (value === undefined) {
    return "–";
  }
  if (area.conditionSuffix) {
    return `${value} ${area.conditionSuffix}`;
  }
  if (!isValidCondition(value)) {
    return (
      <span className={classes.invalidCondition} style={{ color: colors.red700 }}>
        <IconWarningFilled16 color={colors.red700} />
        Invalid value ({value})
      </span>
    );
  }
  return CONDITION_LABELS[value];
}

export function InspectionReportModal({ inspection, schoolName, onClose }) {
  const { values } = inspection;

  return (
    <Modal large onClose={onClose}>
      <ModalTitle>Inspection</ModalTitle>
      <ModalContent>
        <DataTableToolbar>
          <span>
            <strong>School:</strong> {schoolName} | <strong>Date:</strong> {inspection.date} |{" "}
            <strong>Time:</strong> {inspection.time}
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
            {INSPECTION_AREAS.map((area) => (
              <DataTableRow key={area.label}>
                <DataTableCell className={classes.areaCell}>{area.label}</DataTableCell>
                <DataTableCell>
                  <PresentCell value={values[area.present]} />
                </DataTableCell>
                <DataTableCell>
                  {area.condition ? conditionText(area, values[area.condition]) : "–"}
                </DataTableCell>
                {/* The program has no comment field yet */}
                <DataTableCell>–</DataTableCell>
              </DataTableRow>
            ))}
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
