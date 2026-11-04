import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Pagination,
  SingleSelect,
  SingleSelectOption,
  Table,
  TableBody,
  TableCell,
  TableCellHead,
  TableHead,
  TableRow,
  TableRowHead,
} from "@dhis2/ui";
import classes from "./VisitPlanner.module.css";
import { InspectionReportModal } from "./InspectionReportModal";
import { MoreFilters } from "./MoreFilters";
import { pageCount, paginate } from "./utils";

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
  const rows = paginate(filtered, page, pageSize);

  return (
    <section className={classes.panel}>
      <h2 className={classes.panelTitle}>Inspections Overview</h2>

      <div className={classes.schoolBanner}>
        <strong>School:</strong>{" "}
        {selectedSchool ? selectedSchool.name : "Ingen skole valgt"}
      </div>

      <div className={classes.filters}>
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
      </div>

      {error ? (
        <p className={classes.empty}>Could not load inspections: {error.message}</p>
      ) : loading ? (
        <p className={classes.empty}>Loading inspections...</p>
      ) : selectedSchool ? (
        <>
          <Table suppressZebraStriping>
            <TableHead>
              <TableRowHead>
                <TableCellHead dense>Type</TableCellHead>
                <TableCellHead dense>Inspection Date</TableCellHead>
                <TableCellHead dense>Status</TableCellHead>
                <TableCellHead dense align="right">
                  Report
                </TableCellHead>
              </TableRowHead>
            </TableHead>
            <TableBody>
              {rows.map((insp) => (
                <TableRow key={insp.id}>
                  <TableCell dense>{insp.type}</TableCell>
                  <TableCell dense>{insp.date.slice(0, 10)}</TableCell>
                  <TableCell dense>
                    <span className={classes[STATUS_CLASS[insp.status]]}>
                      {insp.status}
                    </span>
                  </TableCell>
                  <TableCell dense align="right">
                    {insp.status === "Complete" && (
                      <Button
                        small
                        secondary
                        onClick={() => setViewing(insp)}
                      >
                        View
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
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
