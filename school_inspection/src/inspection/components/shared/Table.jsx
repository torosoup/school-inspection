import React from "react";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableRow,
} from "@dhis2/ui";
import classes from "../InspectionContent.module.css";

// The blue header colour from the Figma
const HEADER_COLOR = "#cbe5ff";

export function Table({ columns, rows, rowKey, rowProps, emptyMessage, columnGroups }) {
  return (
    <DataTable className={classes.table}>
      <DataTableHead>
        {columnGroups && (
          <DataTableRow>
            {columnGroups.map((group) => (
              <DataTableCell
                key={group.key ?? group.label}
                tag="th"
                scope="colgroup"
                colSpan={String(group.colSpan)}
                align="center"
                backgroundColor={HEADER_COLOR}
              >
                {group.label}
              </DataTableCell>
            ))}
          </DataTableRow>
        )}
        <DataTableRow>
          {columns.map((column) => (
            <DataTableCell
              key={column.key}
              tag="th"
              scope="col"
              width={column.width}
              align={column.align}
              backgroundColor={HEADER_COLOR}
            >
              {column.label}
            </DataTableCell>
          ))}
        </DataTableRow>
      </DataTableHead>
      <DataTableBody>
        {rows.length === 0 && emptyMessage && (
          <DataTableRow>
            <DataTableCell colSpan={String(columns.length)} align="center">
              {emptyMessage}
            </DataTableCell>
          </DataTableRow>
        )}
        {rows.map((row) => (
          <DataTableRow key={rowKey(row)} {...rowProps?.(row)}>
            {columns.map((column) => (
              <DataTableCell
                key={column.key}
                align={column.cellAlign}
                {...column.cellProps?.(row)}
              >
                {column.render ? column.render(row) : row[column.key]}
              </DataTableCell>
            ))}
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  );
}