import React, { useMemo, useState } from "react";
import { Button, Checkbox, Pagination, Tab, TabBar } from "@dhis2/ui";
import classes from "../VisitPlanner.module.css";
import sharedClasses from "../../../components/Shared.module.css";
import { Filter } from "../../../components/Filter";
import { Table } from "../../../components/Table";
import { Toolbar } from "../../../components/Toolbar";
import { paginate } from "../../../utils/paginate";
import { SchoolMap } from "./SchoolMap";

const REASON_OPTIONS = [
  { label: "All", value: "all" },
  ...["Overdue", "Never inspected", "Unfinished", "Follow-up due", "Visit planned"].map(
    (reason) => ({
      label: reason,
      value: reason,
    }),
  ),
];

// Reasons that need no action
const GREY_REASONS = ["Follow-up missed", "No inspection program"];

// Left column: the schools as a list or a map
export function SchoolsPanel({ schools = [], loading, error, selectedSchool, onToggleSchool }) {
  const [activeTab, setActiveTab] = useState("list");
  const [reason, setReason] = useState("all");
  // Only schools that can get inspections, i.e. that have the inspection program
  const [onlyInProgram, setOnlyInProgram] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const inProgram = onlyInProgram ? schools.filter((s) => s.inProgram) : schools;
    return reason === "all" ? inProgram : inProgram.filter((s) => s.reason === reason);
  }, [onlyInProgram, reason, schools]);
  const { rows, currentPage, totalPages } = paginate(filtered, page, pageSize);

  const columns = [
    { key: "name", label: "Schools" },
    {
      key: "lastInspection",
      label: "Last inspection",
      render: (school) => school.lastInspection || "–",
    },
    {
      key: "reason",
      label: "Reason",
      render: (school) =>
        GREY_REASONS.includes(school.reason) ? (
          <span className={classes.note}>{school.reasonText}</span>
        ) : (
          school.reasonText || "–"
        ),
    },
    {
      key: "action",
      label: "",
      cellAlign: "right",
      render: (school) => {
        const isSelected = selectedSchool?.id === school.id;
        return (
          <Button
            small
            primary={!isSelected}
            secondary={isSelected}
            onClick={() => onToggleSchool(school)}
          >
            {isSelected ? "Deselect" : "Select"}
          </Button>
        );
      },
    },
  ];

  return (
    <section className={classes.panel}>
      <h2 className={classes.panelTitle}>Schools</h2>

      <TabBar>
        <Tab selected={activeTab === "list"} onClick={() => setActiveTab("list")}>
          List
        </Tab>
        <Tab selected={activeTab === "map"} onClick={() => setActiveTab("map")}>
          Map
        </Tab>
      </TabBar>

      <Toolbar>
        <Filter
          label="Reason"
          options={REASON_OPTIONS}
          selected={reason}
          onChange={(value) => {
            setReason(value);
            setPage(1);
          }}
        />
        <Checkbox
          label="Only schools with the inspection program"
          checked={onlyInProgram}
          onChange={({ checked }) => {
            setOnlyInProgram(checked);
            setPage(1);
          }}
        />
      </Toolbar>

      {error ? (
        <p className={classes.empty}>Could not load schools: {error.message}</p>
      ) : loading ? (
        <p className={classes.empty}>Loading schools...</p>
      ) : activeTab === "list" ? (
        <>
          <Table
            columns={columns}
            rows={rows}
            rowKey={(school) => school.id}
            rowProps={(school) => ({ selected: selectedSchool?.id === school.id })}
          />
          <div className={sharedClasses.pagination}>
            <Pagination
              page={currentPage}
              pageSize={pageSize}
              pageCount={totalPages}
              total={filtered.length}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </div>
        </>
      ) : (
        <div className={classes.mapWrapper}>
          <h3 className={classes.mapTitle}>Map</h3>
          <SchoolMap
            schools={filtered}
            selectedSchool={selectedSchool}
            onToggleSchool={onToggleSchool}
          />
        </div>
      )}
    </section>
  );
}
