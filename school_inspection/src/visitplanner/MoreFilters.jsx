import React from "react";
import { SingleSelect, SingleSelectOption } from "@dhis2/ui";
import classes from "./VisitPlanner.module.css";

// Plassholder for "More filters" – fylles inn senere
export function MoreFilters() {
  return (
    <div className={classes.select}>
      <SingleSelect dense placeholder="More filters" onChange={() => {}}>
        <SingleSelectOption label="Kommer senere" value="todo" disabled />
      </SingleSelect>
    </div>
  );
}
