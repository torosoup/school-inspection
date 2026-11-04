import React from "react";
import {
  Button,
  DataTableToolbar,
  SingleSelectField,
  SingleSelectOption,
} from "@dhis2/ui";
import { INSPECTION_TYPES } from "../../dummyData";
import classes from "./InspectionListContent.module.css";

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
      <DataTableToolbar className={`${classes.toolbar} ${classes.selectionBar}`}>
        <div className={classes.selectionInfo}>
          <span>{selectedCount} selected</span>
          <Button small onClick={onDeselectAll}>
            Deselect all
          </Button>
        </div>
        <Button small destructive onClick={onDeleteClick}>
          Delete
        </Button>
      </DataTableToolbar>
    );
  }

  return (
    <DataTableToolbar className={classes.toolbar}>
      <SingleSelectField
        dense
        prefix="Type"
        inputWidth="200px"
        selected={typeFilter}
        onChange={({ selected }) => onTypeFilterChange(selected)}
      >
        <SingleSelectOption value="All" label="All" />
        {INSPECTION_TYPES.map((type) => (
          <SingleSelectOption key={type} value={type} label={type} />
        ))}
      </SingleSelectField>
    </DataTableToolbar>
  );
}
