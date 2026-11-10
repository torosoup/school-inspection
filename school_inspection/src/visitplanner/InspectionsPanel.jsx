import React, { useEffect, useMemo, useState } from "react";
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
import { MoreFilters } from "./MoreFilters";
import { paginate } from "./utils";

// Kobler status til CSS-klasse (farge)
const STATUS_CLASS = {
  Planned: "statusPlanned",
  Unfinished: "statusUnfinished",
  Complete: "statusComplete",
};

// DHIS2 event status -> status shown in the table
const STATUS_LABELS = {
  SCHEDULE: "Planned",
  OVERDUE: "Planned",
  ACTIVE: "Unfinished",
  COMPLETED: "Complete",
};

// Høyre kolonne: inspeksjoner for valgt skole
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

  // Ny skole valgt → tilbake til side 1
  useEffect(() => setPage(1), [selectedSchool]);

  const all = useMemo(
    () =>
      inspections
        .filter((inspection) => inspection.orgUnit === selectedSchool?.id)
        .map((inspection) => ({
          ...inspection,
          id: inspection.event,
          type: "Routine",
          date: inspection.occurredAt ?? inspection.scheduledAt ?? "",
          status: STATUS_LABELS[inspection.status] ?? inspection.status,
          values: Object.fromEntries(
            (inspection.dataValues ?? []).map(({ dataElement, value }) => [
              dataElement,
              value,
            ])
          ),
        })),
    [inspections, selectedSchool]
  );
  const filtered = type === "all" ? all : all.filter((i) => i.type === type);
  const { rows, currentPage, totalPages } = paginate(filtered, page, pageSize);

  return (
    <section className={classes.panel}>
      <h2 className={classes.panelTitle}>Inspections Overview</h2>

      <div className={classes.schoolBanner}>
        <strong>School:</strong>{" "}
        {selectedSchool ? selectedSchool.name : "Ingen skole valgt"}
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
            {["Routine", "Follow-up"].map((t) => (
              <SingleSelectOption key={t} label={t} value={t} />
            ))}
          </SingleSelect>
        </div>
        <MoreFilters />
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
                  <DataTableCell>{insp.type}</DataTableCell>
                  <DataTableCell>{insp.date.slice(0, 10)}</DataTableCell>
                  <DataTableCell>
                    <span className={classes[STATUS_CLASS[insp.status]]}>
                      {insp.status}
                    </span>
                  </DataTableCell>
                  <DataTableCell align="right">
                    {insp.status === "Complete" && (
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
        <p className={classes.empty}>Velg en skole for å se inspeksjoner.</p>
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
