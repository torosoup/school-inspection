import React from "react";
import { DataTableToolbar } from "@dhis2/ui";
import classes from "../InspectionContent.module.css";

export function Toolbar({ children }) {
  return <DataTableToolbar className={classes.toolbar}>{children}</DataTableToolbar>;
}