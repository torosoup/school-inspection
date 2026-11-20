import React from "react";
import { longDate } from "../../inspection/dates";
import classes from "./FollowUpSummary.module.css";

// The fixed part of a follow-up: which school, and the deadline for the visit
export function FollowUpSummary({ school, lastInspected, deadline }) {
    return (
        <>
            <div className={classes.card}>
                <div className={classes.top}>
                    <div className={classes.school}>
                        <span className={classes.schoolName}>{school?.name}</span>
                        <span className={classes.muted}>{school?.location}</span>
                    </div>
                    <span className={classes.type}>Follow-up</span>
                </div>
                <span className={classes.muted}>Last inspected {longDate(lastInspected)}</span>
            </div>

            <div className={classes.deadline}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={classes.deadlineIcon}>
                    <circle cx="12" cy="12" r="9.5" />
                    <path d="M12 11v5.5M12 7.5v.01" />
                </svg>
                <span>
                    The follow-up must happen by <strong>{longDate(deadline)}</strong>, six months
                    after the last inspection.
                </span>
            </div>
        </>
    );
}
