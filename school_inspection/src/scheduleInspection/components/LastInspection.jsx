import React from "react";
import { longDate } from "../../inspection/dates";
import classes from "./LastInspection.module.css";

// The chosen school's last completed inspection: when it was, how many goals it set to check,
// and whether a follow-up is already planned. It explains why Follow-up can or can't be chosen.
// inspection is the last completed inspection, or undefined. plannedFollowUp is a planned follow-up, or undefined.
export function LastInspection({ schoolChosen, inspection, goalCount, plannedFollowUp }) {
    function renderText() {
        if (!schoolChosen) {
            return "Choose a school to see its last inspection.";
        }
        if (!inspection) {
            return "No completed inspection yet.";
        }
        const goals =
            goalCount === 0 ? "no goals to check" : goalCount === 1 ? "1 goal to check" : `${goalCount} goals to check`;
        const followUp = plannedFollowUp ? ` · follow-up planned for ${longDate(plannedFollowUp.date)}` : "";
        return `${longDate(inspection.date)} · ${goals}${followUp}`;
    }

    return (
        <div className={classes.box}>
            <strong className={classes.title}>Last inspection</strong>
            <p className={classes.text}>{renderText()}</p>
        </div>
    );
}
