import React, { useState } from "react";
import { Button, Checkbox, NoticeBox, Pagination } from "@dhis2/ui";
import { ConfirmationModal } from "../shared/ConfirmationModal";
import { Table } from "../shared/Table";
import { InspectionListToolbar } from "./InspectionListToolbar";
import sharedClasses from "../shared/Shared.module.css";
import classes from "./InspectionList.module.css";

const PAGE_SIZE = 6;

/**
 * Holds the filter, page and ticks, and shows the toolbar, table and paging for one list
 * @param {Object} props
 * @param {Object[]} props.rows                       { id, school, type, date }
 * @param {string} props.actionLabel                  text on the row button, like "Start"
 * @param {string} [props.actionClassName]
 * @param {boolean} [props.selectable]                show checkboxes and Delete
 * @param {(ids: string[]) => void} [props.onDelete]  gets the ticked ids. Needed if selectable
 * @param {(row: Object) => void} [props.onAction]    gets the clicked row
 */
export function InspectionList({
  rows,
  actionLabel,
  actionClassName,
  selectable = false,
  onDelete,
  onAction = () => {},
}) {
  const [typeFilter, setTypeFilter] = useState("All");
  const [requestedPage, setRequestedPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const filteredRows =
    typeFilter === "All"
      ? rows
      : rows.filter((row) => row.type === typeFilter);
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  // A Delete can remove the last page, and DHIS2's page dropdown crashes on a page that doesn't exist.
  const page = Math.min(requestedPage, pageCount);
  const pageRows = filteredRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Sets the filter and goes back to page 1
  function handleTypeFilterChange(newFilter) {
    setTypeFilter(newFilter);
    setRequestedPage(1);
  }

  // Changes page and clears the ticks, so Delete only affects rows on screen
  function handlePageChange(newPage) {
    setRequestedPage(newPage);
    setSelectedIds([]);
  }

  // Ticks the row, or unticks it if it's already ticked
  function handleToggleRow(id) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  // Runs after the user confirms: deletes the ticked rows, clears the ticks and closes the popup
  function handleConfirmDelete() {
    onDelete(selectedIds);
    setSelectedIds([]);
    setIsDeleteModalOpen(false);
  }

  const columns = [
    { key: "school", label: "Schools" },
    { key: "type", label: "Type" },
    { key: "date", label: "Inspection Date" },
    {
      key: "action",
      label: "",
      cellAlign: "right",
      // TODO: Continue and View don't open the inspection yet
      render: (row) => (
        <Button className={actionClassName} onClick={() => onAction(row)}>
          {actionLabel}
        </Button>
      ),
    },
  ];

  if (selectable) {
    columns.unshift({
      key: "selection",
      label: "",
      width: "48px",
      render: (row) => (
        <Checkbox
          checked={selectedIds.includes(row.id)}
          onChange={() => handleToggleRow(row.id)}
        />
      ),
    });
  }

  const deleteTitle =
    selectedIds.length === 1
      ? "Permanently delete 1 inspection?"
      : `Permanently delete ${selectedIds.length} inspections?`;

  return (
    <div className={classes.list}>
      <InspectionListToolbar
        selectedCount={selectedIds.length}
        typeFilter={typeFilter}
        onTypeFilterChange={handleTypeFilterChange}
        onDeselectAll={() => setSelectedIds([])}
        onDeleteClick={() => setIsDeleteModalOpen(true)}
      />
      <Table
        columns={columns}
        rows={pageRows}
        rowKey={(row) => row.id}
        rowProps={(row) => ({ selected: selectedIds.includes(row.id) })}
        emptyMessage="No inspections to show."
      />
      <div className={sharedClasses.pagination}>
        <Pagination
          hidePageSizeSelect
          page={page}
          pageCount={pageCount}
          pageSize={PAGE_SIZE}
          total={filteredRows.length}
          onPageChange={handlePageChange}
        />
      </div>
      {isDeleteModalOpen && (
        <ConfirmationModal
          title={deleteTitle}
          message={
            <NoticeBox warning title="This can't be undone">
              The inspection and all its answers are removed from DHIS2 for everyone.
              To keep it, choose Keep inspection.
            </NoticeBox>
          }
          confirmLabel="Delete permanently"
          cancelLabel="Keep inspection"
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
}
