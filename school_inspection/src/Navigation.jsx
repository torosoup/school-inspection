import React, { useState } from "react";
import { Menu, MenuItem, Button } from "@dhis2/ui";
import { ScheduleInspectionModal } from "./scheduleInspection/ScheduleInspectionModal";
import classes from "./App.module.css";
import "./christmas.css";

export function Navigation(props) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className={classes.navigation}>
        <Menu>
          <MenuItem
            label="Inspection"
            active={props.activePage === "InspectionOverview" || props.activePage === "InspectionForm"}
            onClick={() => props.activePageHandler("InspectionOverview")}
          />

          <MenuItem
            label="VisitPlanner"
            active={props.activePage === "VisitPlanner"}
            onClick={() => props.activePageHandler("VisitPlanner")}
          />

          <MenuItem
            label="Analytics"
            active={props.activePage === "Analytics"}
            onClick={() => props.activePageHandler("Analytics")}
          />
        </Menu>
      </div>

      <div style={{ padding: "12px" }}>
        <Button primary onClick={() => setShowModal(true)}>
          + Schedule Inspection
        </Button>
      </div>

      <label className={classes.christmasToggle}>
        <input
          className={classes.christmasToggleInput}
          type="checkbox"
          checked={props.christmasMode}
          onChange={(event) => props.onChristmasModeChange(event.target.checked)}
        />
        <span className={classes.christmasToggleLabel}>
          <span aria-hidden="true">❄</span>
          <span>Christmas mode</span>
        </span>
        <span className={classes.toggleTrack} aria-hidden="true" />
      </label>

      <ScheduleInspectionModal
        open={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}