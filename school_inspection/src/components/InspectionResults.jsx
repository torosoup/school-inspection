import React from "react";
import { Table } from "./Table";
import { AREAS } from "../inspectionRules/areas";
import { conditionText, presenceText } from "../inspectionRules/conditionText";

// One inspection's answers: each area with present/count, condition and comment.
// Uses the same helpers as the Review tab, so the answers read the same way everywhere.
// values: { [data element id]: value }, comments: { [area id]: text }
export function InspectionResults({ values, comments }) {
  const columns = [
    { key: "name", label: "Area" },
    { key: "presence", label: "Present/Count", render: (area) => presenceText(area, values) },
    { key: "condition", label: "Condition", render: (area) => conditionText(area, values) },
    { key: "comment", label: "Comments", render: (area) => comments[area.id] || "—" },
  ];

  return <Table columns={columns} rows={AREAS} rowKey={(area) => area.id} />;
}
