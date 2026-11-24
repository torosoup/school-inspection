import React from "react";
import { Button, ButtonStrip } from "@dhis2/ui";
import { Filter } from "../../../components/Filter";
import { Toolbar } from "../../../components/Toolbar";
import classes from "./InspectionList.module.css";
import { INSPECTION_TYPE_LABELS } from "../../../api/constants";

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
  onClearClick,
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
        <ButtonStrip>
          {/* Only lists that pass onClearClick (Unfinished) can clear answers */}
          {onClearClick && (
            <Button small onClick={onClearClick}>
              Clear answers
            </Button>
          )}
          <Button small destructive onClick={onDeleteClick}>
            Delete
          </Button>
        </ButtonStrip>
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
