
import React, { useState } from "react";
import { Menu, MenuItem, Button } from "@dhis2/ui";
import { ScheduleInspectionModal } from "./inspection/ScheduleInspection";

export function Navigation(props) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <Menu>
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

        <MenuItem
          label="Inspection"
          active={props.activePage === "Inspection"}
          onClick={() => props.activePageHandler("Inspection")}
        />
      </Menu>

      <div style={{ padding: "12px" }}>
        <Button
          primary
          onClick={() => setShowModal(true)}
        >
          + Schedule Inspection
        </Button>
      </div>

      <ScheduleInspectionModal
        open={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}
