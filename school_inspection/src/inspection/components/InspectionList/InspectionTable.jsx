import React from "react";
import {
  Button,
  Checkbox,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableRow,
} from "@dhis2/ui";

const HEADER_COLOR = "#cbe5ff";

// One column heading, with the blue header colour from the Figma
function HeaderCell({ children, width }) {
  return (
    <DataTableCell
      tag="th"
      scope="col"
      backgroundColor={HEADER_COLOR}
      width={width}
    >
      {children}
    </DataTableCell>
  );
}

// Draws the table from its props, and keeps no state of its own
export function InspectionTable({
  rows,
  actionLabel,
  actionClassName,
  selectable,
  selectedIds,
  onToggleRow,
  onAction,
}) {
  const columnCount = selectable ? 5 : 4;

  return (
    <DataTable>
      <DataTableHead>
        <DataTableRow>
          {selectable && <HeaderCell width="48px" />}
          <HeaderCell>Schools</HeaderCell>
          <HeaderCell>Type</HeaderCell>
          <HeaderCell>Inspection Date</HeaderCell>
          <HeaderCell />
        </DataTableRow>
      </DataTableHead>
      <DataTableBody>
        {rows.length === 0 && (
          <DataTableRow>
            <DataTableCell colSpan={String(columnCount)} align="center">
              No inspections to show.
            </DataTableCell>
          </DataTableRow>
        )}
        {rows.map((row) => (
          <DataTableRow key={row.id} selected={selectedIds.includes(row.id)}>
            {selectable && (
              <DataTableCell>
                <Checkbox
                  checked={selectedIds.includes(row.id)}
                  onChange={() => onToggleRow(row.id)}
                />
              </DataTableCell>
            )}
            <DataTableCell>{row.school}</DataTableCell>
            <DataTableCell>{row.type}</DataTableCell>
            <DataTableCell>{row.date}</DataTableCell>
            <DataTableCell align="right">
              {/* TODO: Continue and View don't open the inspection yet */}
              <Button className={actionClassName} onClick={() => onAction(row)}>
                {actionLabel}
              </Button>
            </DataTableCell>
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  );
}
