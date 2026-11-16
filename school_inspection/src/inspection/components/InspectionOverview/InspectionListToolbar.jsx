import React from "react";
import { Button } from "@dhis2/ui";
import { Filter } from "../shared/Filter";
import { Toolbar } from "../shared/Toolbar";
import classes from "./InspectionList.module.css";
import { INSPECTION_TYPE_LABELS } from "../../../api/dataStore/inspectionTypes";

const TYPE_OPTIONS = [
  { value: "All", label: "All" },
  ...Object.values(INSPECTION_TYPE_LABELS).map((type) => ({ value: type, label: type })),
];

// Shows the mass-action bar when rows are ticked, otherwise the Type filter
export function InspectionListToolbar({
  selectedCount,
  typeFilter,
  onTypeFilterChange,
  onDeselectAll,
  onDeleteClick,
}) {
  if (selectedCount > 0) {
    return (
      <Toolbar>
        <div className={classes.selectionInfo}>
          <span>{selectedCount} selected</span>
          <Button small onClick={onDeselectAll}>
            Deselect all
          </Button>
        </div>
        <Button small destructive onClick={onDeleteClick}>
          Delete
        </Button>
      </Toolbar>
    );
  }

  return (
    <Toolbar>
      <Filter
        label="Type"
        options={TYPE_OPTIONS}
        selected={typeFilter}
        onChange={onTypeFilterChange}
      />
    </Toolbar>
  );
}
