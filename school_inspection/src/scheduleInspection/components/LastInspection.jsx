import React from "react";
import classes from "./LastInspection.module.css";

// The chosen school's last inspection. Not built yet, so it shows a placeholder.
export function LastInspection() {
    return (
        <div className={classes.box}>
            <strong className={classes.title}>Last inspection</strong>
            <p className={classes.text}>
                Previous inspection history will be displayed here.
            </p>
        </div>
    );
}
