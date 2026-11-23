import React from "react";
import { INSPECTION_TYPE_LABELS } from "../../api/dataStore/inspectionTypes";
import fieldClasses from "./Field.module.css";
import classes from "./TypeField.module.css";

const DESCRIPTIONS = {
    ROUTINE: "Full inspection of all areas",
    FOLLOW_UP: "Check progress on agreed priority areas",
};

// Choosing Routine or Follow-up.
// followUpDisabledReason is set when Follow-up can't be chosen. It's shown under the buttons.
export function TypeField({ value, onChange, followUpDisabledReason }) {
    return (
        <fieldset className={classes.fieldset}>
            <legend className={`${fieldClasses.label} ${classes.legend}`}>
                Inspection type
            </legend>

            <div className={classes.grid}>
                {Object.keys(INSPECTION_TYPE_LABELS).map((type) => {
                    const selected = value === type;
                    const disabled = type === "FOLLOW_UP" && Boolean(followUpDisabledReason);

                    return (
                        <button
                            key={type}
                            type="button"
                            onClick={() => onChange(type)}
                            disabled={disabled}
                            aria-pressed={selected}
                            aria-describedby={disabled ? "follow-up-reason" : undefined}
                            className={selected ? `${classes.button} ${classes.selected}` : classes.button}
                        >
                            <strong className={classes.title}>
                                {INSPECTION_TYPE_LABELS[type]}
                            </strong>
                            <span className={classes.description}>
                                {DESCRIPTIONS[type]}
                            </span>
                        </button>
                    );
                })}
            </div>

            {followUpDisabledReason && (
                <p id="follow-up-reason" className={classes.reason}>{followUpDisabledReason}</p>
            )}
        </fieldset>
    );
}
