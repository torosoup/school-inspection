import React from "react";
import { colors, IconWarningFilled16 } from "@dhis2/ui";
import { timeAgo } from "../../../utils/dates";
import classes from "./InspectionList.module.css";

// A date and how long ago it was, like "2026-05-14 (6 months ago)".
// warn: in red with a warning icon, when the inspector should act.
// note: text after the time ago, like " · No follow-up".
export function DateAgo({ date, warn, note }) {
  if (warn) {
    return (
      <span className={classes.needsAction}>
        <IconWarningFilled16 color={colors.red700} />
        {date} ({timeAgo(date)})
      </span>
    );
  }
  return (
    <>
      {date}{" "}
      {timeAgo(date) && (
        <span className={classes.when}>
          ({timeAgo(date)}){note}
        </span>
      )}
    </>
  );
}
