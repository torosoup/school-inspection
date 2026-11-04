import React, { useMemo, useState } from "react";
import {
  Button,
  Pagination,
  SingleSelect,
  SingleSelectOption,
  Tab,
  TabBar,
  Table,
  TableBody,
  TableCell,
  TableCellHead,
  TableHead,
  TableRow,
  TableRowHead,
} from "@dhis2/ui";
import classes from "./VisitPlanner.module.css";
import { MoreFilters } from "./MoreFilters";
import { pageCount, paginate } from "./utils";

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
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(
    () =>
      reason === "all" ? schools : schools.filter((s) => s.reason === reason),
    [reason, schools]
  );
  const rows = paginate(filtered, page, pageSize);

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

      <div className={classes.filters}>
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
        <MoreFilters />
      </div>

      {error ? (
        <p className={classes.empty}>Could not load schools: {error.message}</p>
      ) : loading ? (
        <p className={classes.empty}>Loading schools...</p>
      ) : activeTab === "list" ? (
        <>
          <Table suppressZebraStriping>
            <TableHead>
              <TableRowHead>
                <TableCellHead dense>Schools</TableCellHead>
                <TableCellHead dense>Last inspection</TableCellHead>
                <TableCellHead dense>Reason</TableCellHead>
                <TableCellHead dense />
              </TableRowHead>
            </TableHead>
            <TableBody>
              {rows.map((school) => {
                const isSelected = selectedSchool?.id === school.id;
                return (
                  <TableRow
                    key={school.id}
                    className={isSelected ? classes.selectedRow : undefined}
                  >
                    <TableCell dense>{school.name}</TableCell>
                    <TableCell dense>{school.lastInspection || "–"}</TableCell>
                    <TableCell dense>{school.reason}</TableCell>
                    <TableCell dense align="right">
                      <Button
                        small
                        primary={!isSelected}
                        secondary={isSelected}
                        onClick={() => onToggleSchool(school)}
                      >
                        {isSelected ? "Deselect" : "Select"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <div className={classes.pagination}>
            <Pagination
              page={page}
              pageSize={pageSize}
              pageCount={pageCount(filtered.length, pageSize)}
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
          {/* TODO: bytt ut med react-leaflet + skolenes koordinater fra API */}
          <div className={classes.mapPlaceholder}>Kartet kommer her</div>
        </div>
      )}
    </section>
  );
}
