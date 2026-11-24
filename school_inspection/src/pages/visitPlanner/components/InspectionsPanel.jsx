import React, { useEffect, useState } from "react";
import {
  Button,
  colors,
  IconCalendar16,
  IconCheckmark16,
  IconEdit16,
  IconWarning16,
  Pagination,
} from "@dhis2/ui";
import classes from "../VisitPlanner.module.css";
import sharedClasses from "../../../components/Shared.module.css";
import { Filter } from "../../../components/Filter";
import { Table } from "../../../components/Table";
import { Toolbar } from "../../../components/Toolbar";
import { InspectionReport } from "../../../components/InspectionReport";
import { paginate } from "../../../utils/paginate";
import { inspectionsForSchool } from "../../../api/inspections/helpers";
import { INSPECTION_TYPE_LABELS } from "../../../api/constants";
import { daysFromToday } from "../../../utils/dates";

const STATUS = {
  PLANNED: { label: "Planned", icon: <IconCalendar16 color={colors.blue600} /> },
  OVERDUE: { label: "Overdue", icon: <IconWarning16 color={colors.red600} /> },
  ACTIVE: { label: "Unfinished", icon: <IconEdit16 color={colors.yellow700} /> },
  COMPLETED: { label: "Complete", icon: <IconCheckmark16 color={colors.green600} /> },
};

// Overdue by the date, like the school list, since DHIS2 doesn't always set OVERDUE
function statusOf(inspection) {
  if (inspection.status === "SCHEDULE" || inspection.status === "OVERDUE") {
    return daysFromToday(inspection.date) < 0 ? "OVERDUE" : "PLANNED";
  }
  return inspection.status;
}

const TYPE_OPTIONS = [
  { label: "All", value: "all" },
  ...Object.entries(INSPECTION_TYPE_LABELS).map(([code, label]) => ({ label, value: code })),
];

// Right column: inspections for the selected school
export function InspectionsPanel({ inspections = [], loading, error, selectedSchool }) {
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewing, setViewing] = useState(null);

  // New school selected -> back to page 1
  useEffect(() => setPage(1), [selectedSchool]);

  const forSchool = inspectionsForSchool(inspections, selectedSchool?.id).sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const filtered = type === "all" ? forSchool : forSchool.filter((i) => i.type === type);
  const { rows, currentPage, totalPages } = paginate(filtered, page, pageSize);

  const columns = [
    { key: "type", label: "Type", render: (insp) => INSPECTION_TYPE_LABELS[insp.type] },
    { key: "date", label: "Inspection Date" },
    {
      key: "status",
      label: "Status",
      render: (insp) => {
        const status = STATUS[statusOf(insp)];
        return (
          <span className={classes.status}>
            {status?.icon}
            {status?.label ?? insp.status}
          </span>
        );
      },
    },
    {
      key: "report",
      label: "Report",
      align: "right",
      cellAlign: "right",
      render: (insp) =>
        insp.status === "COMPLETED" && (
          <Button small secondary onClick={() => setViewing(insp)}>
            View
          </Button>
        ),
    },
  ];

  return (
    <section className={classes.panel}>
      <h2 className={classes.panelTitle}>Inspections Overview</h2>

      <div className={classes.schoolBanner}>
        <strong>School:</strong> {selectedSchool ? selectedSchool.name : "No school selected"}
      </div>

      <Toolbar>
        <Filter
          label="Type"
          options={TYPE_OPTIONS}
          selected={type}
          onChange={(value) => {
            setType(value);
            setPage(1);
          }}
        />
      </Toolbar>

      {error ? (
        <p className={classes.empty}>Could not load inspections: {error.message}</p>
      ) : loading ? (
        <p className={classes.empty}>Loading inspections...</p>
      ) : selectedSchool ? (
        <>
          <Table columns={columns} rows={rows} rowKey={(insp) => insp.id} />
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
        <p className={classes.empty}>Select a school to see its inspections.</p>
      )}

      {viewing && (
        <InspectionReport
          inspection={viewing}
          schoolName={selectedSchool?.name}
          onClose={() => setViewing(null)}
        />
      )}
    </section>
  );
}
