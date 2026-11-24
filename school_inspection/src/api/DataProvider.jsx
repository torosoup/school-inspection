import React from "react";
import { DataContext } from "./DataContext";
import { useLoadSchools } from "./schools";
import { useLoadInspections } from "./inspections/inspections";
import { useLoadInspectionTypes } from "./inspections/types/inspectionTypes";
import { useLoadGoals } from "./inspections/goals";
import { useLoadComments } from "./inspections/comments";
import { useLoadReportReceipts } from "./inspections/reportReceipts";

// Loads all data once and shares it with every page.
// When one page saves something and calls refetch, every page gets the new data.
export function DataProvider({ children }) {
  const schools = useLoadSchools();
  const inspectionTypes = useLoadInspectionTypes();
  const inspections = useLoadInspections(inspectionTypes);
  const goals = useLoadGoals();
  const comments = useLoadComments();
  const reportReceipts = useLoadReportReceipts();

  const data = { schools, inspectionTypes, inspections, goals, comments, reportReceipts };

  return <DataContext.Provider value={data}>{children}</DataContext.Provider>;
}
