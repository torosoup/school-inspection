import React, { useState } from "react";
import { Button, Checkbox, Pagination, SegmentedControl } from "@dhis2/ui";
import { ConfirmationModal } from "./components/ConfirmationModal";
import { Filter } from "./components/Filter";
import { Table } from "./components/Table";
import { Toolbar } from "./components/Toolbar";
import {
  COMPLETED_INSPECTIONS,
  INSPECTION_TYPES,
  UNFINISHED_INSPECTIONS,
  UPCOMING_INSPECTIONS,
} from "./dummyData";
import classes from "./components/InspectionContent.module.css";

const PAGE_SIZE = 6;

const TABS = [
  { label: "Upcoming", value: "Upcoming" },
  { label: "Unfinished", value: "Unfinished" },
  { label: "Completed", value: "Completed" },
];

export function Inspection({ activePageHandler }) {
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [upcomingRows, setUpcomingRows] = useState(UPCOMING_INSPECTIONS);
  const [unfinishedRows, setUnfinishedRows] = useState(UNFINISHED_INSPECTIONS);
  const [typeFilter, setTypeFilter] = useState("All");
  const [requestedPage, setRequestedPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const rows = activeTab === "Upcoming"
    ? upcomingRows
    : activeTab === "Unfinished"
      ? unfinishedRows
      : COMPLETED_INSPECTIONS;
  const filteredRows = typeFilter === "All"
    ? rows
    : rows.filter((row) => row.type === typeFilter);
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const pageRows = filteredRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectable = activeTab !== "Completed";

  function handleTabChange(tab) {
    setActiveTab(tab);
    setTypeFilter("All");
    setRequestedPage(1);
    setSelectedIds([]);
    setIsDeleteModalOpen(false);
  }

  // Removes the rows with the given ids from the upcoming list
  function deleteUpcomingRows(ids) {
    setUpcomingRows(upcomingRows.filter((row) => !ids.includes(row.id)));
  }

  // Removes the rows with the given ids from the unfinished list
  function deleteUnfinishedRows(ids) {
    setUnfinishedRows(unfinishedRows.filter((row) => !ids.includes(row.id)));
  }

  function handleConfirmDelete() {
    if (activeTab === "Upcoming") {
      deleteUpcomingRows(selectedIds);
    } else {
      deleteUnfinishedRows(selectedIds);
    }
    setSelectedIds([]);
    setIsDeleteModalOpen(false);
  }

  function handleToggleRow(id) {
    setSelectedIds((previous) => previous.includes(id)
      ? previous.filter((selectedId) => selectedId !== id)
      : [...previous, id]);
  }

  const columns = [
    ...(selectable ? [{
      key: "selection",
      label: "",
      width: "48px",
      render: (row) => (
        <Checkbox
          checked={selectedIds.includes(row.id)}
          onChange={() => handleToggleRow(row.id)}
        />
      ),
    }] : []),
    { key: "school", label: "Schools" },
    { key: "type", label: "Type" },
    { key: "date", label: "Inspection Date" },
    {
      key: "action",
      label: "",
      align: "right",
      cellAlign: "right",
      render: (row) => (
        <Button
          className={activeTab === "Upcoming" ? classes.startButton : activeTab === "Unfinished" ? classes.continueButton : undefined}
          onClick={() => activeTab === "Upcoming" && activePageHandler("InspectionForm", row)}
        >
          {activeTab === "Upcoming" ? "Start" : activeTab === "Unfinished" ? "Continue" : "View"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h1 className={classes.title}>Inspections</h1>
      <p className={classes.subtitle}>Your Overview</p>

      <div className={classes.tabs}>
        <SegmentedControl
          ariaLabel="Inspection list"
          options={TABS}
          selected={activeTab}
          onChange={({ value }) => handleTabChange(value)}
        />
      </div>

      <div className={classes.list}>
        <Toolbar>
          {selectedIds.length > 0 ? (
            <>
              <div className={classes.selectionInfo}>
                <span>{selectedIds.length} selected</span>
                <Button small onClick={() => setSelectedIds([])}>Deselect all</Button>
              </div>
              <Button small destructive onClick={() => setIsDeleteModalOpen(true)}>Delete</Button>
            </>
          ) : (
            <Filter
              label="Type"
              options={[
                { value: "All", label: "All" },
                ...INSPECTION_TYPES.map((type) => ({ value: type, label: type })),
              ]}
              selected={typeFilter}
              onChange={(value) => {
                setTypeFilter(value);
                setRequestedPage(1);
              }}
            />
          )}
        </Toolbar>
        <Table
          columns={columns}
          rows={pageRows}
          rowKey={(row) => row.id}
          rowProps={(row) => ({ selected: selectedIds.includes(row.id) })}
          emptyMessage="No inspections to show."
        />
        <div className={classes.pagination}>
          <Pagination
            hidePageSizeSelect
            page={page}
            pageCount={pageCount}
            pageSize={PAGE_SIZE}
            total={filteredRows.length}
            onPageChange={(newPage) => {
              setRequestedPage(newPage);
              setSelectedIds([]);
            }}
          />
        </div>
      </div>
      {isDeleteModalOpen && (
        <ConfirmationModal
          title={selectedIds.length === 1 ? "Delete 1 inspection?" : `Delete ${selectedIds.length} inspections?`}
          message="You can't undo this."
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
}
