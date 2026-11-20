import React from "react";
import { Button, Modal, ModalContent } from "@dhis2/ui";
import { INSPECTION_TYPE_LABELS } from "../../api/dataStore/inspectionTypes";
import { longDate } from "../../inspection/dates";
import classes from "./PlannedModal.module.css";

// Shown after an inspection was planned. Without onPlanAnother, only Done is shown.
export function PlannedModal({ schoolName, location, date, time, type, onPlanAnother, onDone }) {
    return (
        <Modal position="middle" onClose={onDone}>
            <ModalContent>
                <div className={classes.content}>
                    <div className={classes.icon}>
                        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                    </div>

                    <h2 className={classes.title}>Added to your plan</h2>

                    <p role="status" className={classes.text}>
                        {INSPECTION_TYPE_LABELS[type]} inspection at <strong>{schoolName}</strong>
                        {location && `, ${location}`}
                        <br />
                        on <strong>{longDate(date)} at {time}</strong>
                    </p>

                    <div className={classes.actions}>
                        <Button primary large onClick={onDone}>Done</Button>
                        {onPlanAnother && (
                            <Button large onClick={onPlanAnother}>Plan another visit</Button>
                        )}
                    </div>
                </div>
            </ModalContent>
        </Modal>
    );
}
