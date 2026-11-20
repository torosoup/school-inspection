import React from "react";
import { INSPECTION_TYPE_LABELS } from "../../api/dataStore/inspectionTypes";

const DESCRIPTIONS = {
    ROUTINE: "Full inspection of all areas",
    FOLLOW_UP: "Check progress on agreed priority areas",
};

// Choosing Routine or Follow-up
export function TypeField({ value, onChange }) {
    return (
        <fieldset className="inspection-modal__type-field">
            <legend className="inspection-modal__label inspection-modal__type-label">
                Inspection type
            </legend>

            <div className="inspection-modal__type-grid">
                {Object.keys(INSPECTION_TYPE_LABELS).map((type) => {
                    const selected = value === type;

                    return (
                        <button
                            key={type}
                            type="button"
                            onClick={() => onChange(type)}
                            aria-pressed={selected}
                            className={`inspection-modal__type-button ${
                                selected ? "inspection-modal__type-button--selected" : ""
                            }`}
                        >
                            <strong className="inspection-modal__type-title">
                                {INSPECTION_TYPE_LABELS[type]}
                            </strong>
                            <span className="inspection-modal__type-description">
                                {DESCRIPTIONS[type]}
                            </span>
                        </button>
                    );
                })}
            </div>
        </fieldset>
    );
}
