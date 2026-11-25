import React from "react";
import { DataTable, DataTableBody, DataTableCell, DataTableHead, DataTableRow } from "@dhis2/ui";
import { useIsNarrow } from "../utils/useIsNarrow";
import classes from "./Shared.module.css";

// The blue header colour from the Figma
const HEADER_COLOR = "#cbe5ff";

function getCardLabels(columns, columnGroups) {
  const groupNames = (columnGroups ?? []).flatMap((group) =>
    Array(Number(group.colSpan)).fill(group.label),
  );
  return columns.map((column, index) => {
    const isRepeated = columns.filter((other) => other.label === column.label).length > 1;
    return isRepeated && groupNames[index] ? `${groupNames[index]}: ${column.label}` : column.label;
  });
}

// A column or a column group can have a className, which is put on all its cells (like a separator line).
// headerColor changes the colour of the column names, like red for overdue visits.
// rowHeading is optional: it gets a row and returns a heading to show above it, or null for none.
// On narrow widths each row becomes a card with the column names inside it (see Shared.module.css).
// cardsBelow is that width in pixels. Tables with many columns need a higher one.
export function Table({
  columns,
  rows,
  rowKey,
  rowProps,
  rowHeading,
  emptyMessage,
  columnGroups,
  headerColor = HEADER_COLOR,
  cardsBelow = 440,
}) {
  const { ref: boxRef, isNarrow } = useIsNarrow(cardsBelow);
  const titleKey = columns.find((column) => column.label)?.key;
  const cardLabels = getCardLabels(columns, columnGroups);

  return (
    <div
      ref={boxRef}
      className={isNarrow ? `${classes.tableBox} ${classes.cards}` : classes.tableBox}
    >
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
                  {columns.map((column, index) => {
                    // A className from cellProps is added to ours, so the card styling is kept
                    const { className, ...cellProps } = column.cellProps?.(row) ?? {};
                    return (
                      <DataTableCell
                        key={column.key}
                        align={column.cellAlign}
                        className={`${classes.cell} ${column.key === titleKey ? classes.titleCell : ""} ${column.className ?? ""} ${className ?? ""}`}
                        {...cellProps}
                      >
                        {/* The column name, only shown when the row is a card */}
                        {column.label && (
                          <span className={classes.cardLabel}>{cardLabels[index]}</span>
                        )}
                        <div className={classes.cardValue}>
                          {column.render ? column.render(row) : row[column.key]}
                        </div>
                      </DataTableCell>
                    );
                  })}
                </DataTableRow>
              </React.Fragment>
            );
          })}
        </DataTableBody>
      </DataTable>
    </div>
  );
}
