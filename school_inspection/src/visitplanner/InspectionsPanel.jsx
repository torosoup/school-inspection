import React, { useEffect, useState } from "react";
import {
  Button,
  Pagination,
  SingleSelect,
  SingleSelectOption,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableColumnHeader,
  DataTableHead,
  DataTableRow,
  DataTableToolbar,
} from "@dhis2/ui";
import classes from "./VisitPlanner.module.css";
import { InspectionReportModal } from "./InspectionReportModal";
import { paginate } from "./utils";
import { inspectionsForSchool } from "../api/inspections";
import { INSPECTION_TYPE_LABELS } from "../api/dataStore/inspectionTypes";

// DHIS2 event status -> text and colour shown in the table
const STATUS = {
  SCHEDULE: { label: "Planned", className: "statusPlanned" },
  OVERDUE: { label: "Planned", className: "statusPlanned" },
  ACTIVE: { label: "Unfinished", className: "statusUnfinished" },
  COMPLETED: { label: "Complete", className: "statusComplete" },
};

// Right column: inspections for the selected school
export function InspectionsPanel({
  inspections = [],
  loading,
  error,
  selectedSchool,
}) {
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewing, setViewing] = useState(null);

  // New school selected -> back to page 1
  useEffect(() => setPage(1), [selectedSchool]);

  const forSchool = inspectionsForSchool(inspections, selectedSchool?.id);
  const filtered =
    type === "all" ? forSchool : forSchool.filter((i) => i.type === type);
  const { rows, currentPage, totalPages } = paginate(filtered, page, pageSize);

  return (
    <section className={classes.panel}>
      <h2 className={classes.panelTitle}>Inspections Overview</h2>

      <div className={classes.schoolBanner}>
        <strong>School:</strong>{" "}
        {selectedSchool ? selectedSchool.name : "No school selected"}
      </div>

      <DataTableToolbar className={classes.filters}>
        <div className={classes.select}>
          <SingleSelect
            dense
            prefix="Type"
            selected={type}
            onChange={({ selected }) => {
              setType(selected);
              setPage(1);
            }}
          >
            <SingleSelectOption label="All" value="all" />
            {Object.entries(INSPECTION_TYPE_LABELS).map(([code, label]) => (
              <SingleSelectOption key={code} label={label} value={code} />
            ))}
          </SingleSelect>
        </div>
      </DataTableToolbar>

      {error ? (
        <p className={classes.empty}>Could not load inspections: {error.message}</p>
      ) : loading ? (
        <p className={classes.empty}>Loading inspections...</p>
      ) : selectedSchool ? (
        <>
          <DataTable>
            <DataTableHead>
              <DataTableRow>
                <DataTableColumnHeader>Type</DataTableColumnHeader>
                <DataTableColumnHeader>Inspection Date</DataTableColumnHeader>
                <DataTableColumnHeader>Status</DataTableColumnHeader>
                <DataTableColumnHeader align="right">
                  Report
                </DataTableColumnHeader>
              </DataTableRow>
            </DataTableHead>
            <DataTableBody>
              {rows.map((insp) => (
                <DataTableRow key={insp.id}>
                  <DataTableCell>{INSPECTION_TYPE_LABELS[insp.type]}</DataTableCell>
                  <DataTableCell>{insp.date}</DataTableCell>
                  <DataTableCell>
                    <span className={classes[STATUS[insp.status]?.className]}>
                      {STATUS[insp.status]?.label ?? insp.status}
                    </span>
                  </DataTableCell>
                  <DataTableCell align="right">
                    {insp.status === "COMPLETED" && (
                      <Button
                        small
                        secondary
                        onClick={() => setViewing(insp)}
                      >
                        View
                      </Button>
                    )}
                  </DataTableCell>
                </DataTableRow>
              ))}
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
        <p className={classes.empty}>Select a school to see its inspections.</p>
      )}

      {viewing && (
        <InspectionReportModal
          inspection={viewing}
          schoolName={selectedSchool?.name}
          onClose={() => setViewing(null)}
        />
      )}
    </section>
  );
}
