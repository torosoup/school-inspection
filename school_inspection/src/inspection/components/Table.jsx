import React from "react";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableRow,
} from "@dhis2/ui";
import classes from "./InspectionContent.module.css";

export function Table({ columns, rows, rowKey, rowProps, emptyMessage }) {
  return (
    <DataTable className={classes.table}>
      <DataTableHead>
        <DataTableRow>
          {columns.map((column) => (
            <DataTableCell
              key={column.key}
              tag="th"
              scope="col"
              width={column.width}
              align={column.align}
              backgroundColor="#cbe5ff"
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
              <DataTableCell key={column.key} align={column.cellAlign}>
                {column.render ? column.render(row) : row[column.key]}
              </DataTableCell>
            ))}
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  );
}