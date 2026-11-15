import React from "react";
import { Menu, MenuItem } from "@dhis2/ui";

export function Navigation(props) {
  return (
    <Menu>
      <MenuItem
        label="Inspection"
        active={props.activePage === "InspectionOverview" || props.activePage === "InspectionForm"}
        onClick={() => props.activePageHandler("InspectionOverview")}
      />
      <MenuItem
        label="VisitPlanner"
        active={props.activePage == "VisitPlanner"}
        onClick={() => props.activePageHandler("VisitPlanner")}
      />
      <MenuItem
        label="Analytics"
        active={props.activePage == "Analytics"}
        onClick={() => props.activePageHandler("Analytics")}
      />
    </Menu>
  );
}
