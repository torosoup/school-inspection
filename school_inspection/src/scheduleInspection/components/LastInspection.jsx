import React from "react";

// The chosen school's last inspection. Not built yet, so it shows a placeholder.
export function LastInspection() {
    return (
        <div className="inspection-modal__history">
            <strong className="inspection-modal__history-title">Last inspection</strong>
            <p className="inspection-modal__history-text">
                Previous inspection history will be displayed here.
            </p>
        </div>
    );
}
