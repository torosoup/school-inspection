import React, { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  Pagination,
  SingleSelect,
  SingleSelectOption,
  Tab,
  TabBar,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableColumnHeader,
  DataTableHead,
  DataTableRow,
  DataTableToolbar,
} from "@dhis2/ui";
import classes from "./VisitPlanner.module.css";
import { paginate } from "./utils";
import { SchoolMap } from "./SchoolMap";

// Venstre kolonne: liste/kart over skoler med Select/Deselect
export function SchoolsPanel({
  schools = [],
  loading,
  error,
  selectedSchool,
  onToggleSchool,
}) {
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

      <DataTableToolbar className={classes.filters}>
        <div className={classes.select}>
          <SingleSelect
            dense
            prefix={activeTab === "list" ? "Reason" : "Type"}
            selected={reason}
            onChange={({ selected }) => {
              setReason(selected);
              setPage(1);
            }}
          >
            <SingleSelectOption label="All" value="all" />
            {["Follow-up due", "Unfinished", "No previous inspection", "Routine due"].map((r) => (
              <SingleSelectOption key={r} label={r} value={r} />
            ))}
          </SingleSelect>
        </div>
        <Checkbox
          label="Only schools with the inspection program"
          checked={onlyInProgram}
          onChange={({ checked }) => {
            setOnlyInProgram(checked);
            setPage(1);
          }}
        />
      </DataTableToolbar>

      {error ? (
        <p className={classes.empty}>Could not load schools: {error.message}</p>
      ) : loading ? (
        <p className={classes.empty}>Loading schools...</p>
      ) : activeTab === "list" ? (
        <>
          <DataTable>
            <DataTableHead>
              <DataTableRow>
                <DataTableColumnHeader>Schools</DataTableColumnHeader>
                <DataTableColumnHeader>Last inspection</DataTableColumnHeader>
                <DataTableColumnHeader>Reason</DataTableColumnHeader>
                <DataTableColumnHeader />
              </DataTableRow>
            </DataTableHead>
            <DataTableBody>
              {rows.map((school) => {
                const isSelected = selectedSchool?.id === school.id;
                return (
                  <DataTableRow
                    key={school.id}
                    selected={isSelected}
                  >
                    <DataTableCell>{school.name}</DataTableCell>
                    <DataTableCell>{school.lastInspection || "–"}</DataTableCell>
                    <DataTableCell>{school.reason}</DataTableCell>
                    <DataTableCell align="right">
                      <Button
                        small
                        primary={!isSelected}
                        secondary={isSelected}
                        onClick={() => onToggleSchool(school)}
                      >
                        {isSelected ? "Deselect" : "Select"}
                      </Button>
                    </DataTableCell>
                  </DataTableRow>
                );
              })}
            </DataTableBody>
          </DataTable>
          <div className={classes.pagination}>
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
