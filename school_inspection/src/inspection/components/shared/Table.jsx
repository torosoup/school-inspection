import React from "react";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableRow,
} from "@dhis2/ui";
import classes from "./Shared.module.css";

// The blue header colour from the Figma
const HEADER_COLOR = "#cbe5ff";

// A column or a column group can have a className, which is put on all its cells (like a separator line).
// headerColor changes the colour of the column names, like red for overdue visits.
// rowHeading is optional: it gets a row and returns a heading to show above it, or null for none.
export function Table({
  columns,
  rows,
  rowKey,
  rowProps,
  rowHeading,
  emptyMessage,
  columnGroups,
  headerColor = HEADER_COLOR,
}) {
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
                // The group names are titles above the columns, like in the Figma.
                // Without a colour, DHIS2 makes header cells grey.
                backgroundColor="transparent"
                className={`${classes.groupTitle} ${group.className ?? ""}`}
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
              backgroundColor={headerColor}
              className={column.className}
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
        {rows.map((row) => {
          const heading = rowHeading?.(row);
          return (
            <React.Fragment key={rowKey(row)}>
              {heading && (
                <DataTableRow>
                  <DataTableCell colSpan={String(columns.length)} className={classes.rowHeading}>
                    {heading}
                  </DataTableCell>
                </DataTableRow>
              )}
              <DataTableRow {...rowProps?.(row)}>
                {columns.map((column) => (
                  <DataTableCell
                    key={column.key}
                    align={column.cellAlign}
                    className={column.className}
                    {...column.cellProps?.(row)}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </DataTableCell>
                ))}
              </DataTableRow>
            </React.Fragment>
          );
        })}
      </DataTableBody>
    </DataTable>
  );
}