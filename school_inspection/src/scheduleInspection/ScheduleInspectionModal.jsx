import React, { useEffect, useState } from "react";
import {
    Modal,
    ModalTitle,
    ModalContent,
    ModalActions,
    Button,
} from "@dhis2/ui";
import { useSchools } from "../api/schools";
import { usePlanInspection } from "../api/planInspection";
import { INSPECTION_TYPE_LABELS } from "../api/dataStore/inspectionTypes";
import { PlannedModal } from "./components/PlannedModal";
import { FailedModal } from "./components/FailedModal";
import { FollowUpSummary } from "./components/FollowUpSummary";
import "./ScheduleInspectionModal.css";

const inspectionTypes = [
    { id: "ROUTINE", description: "Full inspection of all areas" },
    { id: "FOLLOW_UP", description: "Check progress on agreed priority areas" },
];

const availableTimes = [
    "08:00", "08:30", "09:00", "09:30",
    "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30",
    "16:00",
];

// get date
const getLocalDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

// followUp is optional: { schoolId, lastInspected, deadline }.
// With it, the school and type are fixed and only the date and time can be chosen.
export function ScheduleInspectionModal({ open, onClose, followUp, onPlanned }) {
    const [school, setSchool] = useState("");
    const [inspectionDate, setInspectionDate] = useState("");
    const [inspectionTime, setInspectionTime] = useState("09:00");
    const [inspectionType, setInspectionType] = useState("ROUTINE");

    const {
        schools,
        loading: loadingSchools,
        error: schoolsError,
    } = useSchools();

    const { planInspection, error: planError } = usePlanInspection();

    const [view, setView] = useState("form"); // "form", "planned" or "failed"
    const [submitting, setSubmitting] = useState(false);
    const [validationMessage, setValidationMessage] = useState("");

    // planInspection never finishes when it fails, so we watch its error instead
    useEffect(() => {
        if (planError) {
            setSubmitting(false);
            setView("failed");
        }
    }, [planError]);

    const isFollowUp = Boolean(followUp);
    const schoolId = isFollowUp ? followUp.schoolId : school;
    const type = isFollowUp ? "FOLLOW_UP" : inspectionType;

    const selectedSchool = schools.find(
        (schoolOption) => schoolOption.id === schoolId
    );

    function resetForm() {
        setSchool("");
        setInspectionDate("");
        setInspectionTime("09:00");
        setInspectionType("ROUTINE");
        setValidationMessage("");
        setView("form");
    }

    function handleClose() {
        resetForm();
        onClose();
    }

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!schoolId || !inspectionDate || !inspectionTime) {
            setValidationMessage("Please fill in all required fields.");
            return;
        }

        setValidationMessage("");
        setSubmitting(true);

        await planInspection({
            schoolId,
            date: inspectionDate,
            time: inspectionTime,
            type,
        });

        setSubmitting(false);
        setView("planned");
        if (onPlanned) {
            onPlanned();
        }
    };

    if (!open) return null;

    if (view === "planned") {
        return (
            <PlannedModal
                schoolName={selectedSchool?.name}
                location={selectedSchool?.location}
                date={inspectionDate}
                time={inspectionTime}
                type={type}
                onPlanAnother={isFollowUp ? null : resetForm}
                onDone={handleClose}
            />
        );
    }

    if (view === "failed") {
        return (
            <FailedModal onBack={() => setView("form")} onClose={handleClose} />
        );
    }

    const today = getLocalDate();

    return (
        <Modal onClose={handleClose}>
            <ModalTitle>
                <span className="inspection-modal__title">
                    {isFollowUp ? "Plan follow-up" : "Plan inspection"}
                </span>
            </ModalTitle>

            <ModalContent>
                <p className="inspection-modal__intro">
                    {isFollowUp
                        ? "Choose when to visit."
                        : "Add a school visit to your plan. You can change it later"}
                </p>

                <form id="inspection-form" onSubmit={handleSubmit}>
                    {isFollowUp && (
                        <FollowUpSummary
                            school={selectedSchool}
                            lastInspected={followUp.lastInspected}
                            deadline={followUp.deadline}
                        />
                    )}

                    {!isFollowUp && (
                        <>
                            {/* School */}
                            <div className="inspection-modal__field">
                                <label htmlFor="schedule-school" className="inspection-modal__label">School</label>

                                <select
                                    id="schedule-school"
                                    value={school}
                                    onChange={(e) => setSchool(e.target.value)}
                                    required
                                    disabled={loadingSchools || Boolean(schoolsError)}
                                    className="inspection-modal__input"
                                >
                                    <option value="">
                                        {loadingSchools ? "Loading schools..." : "Select school"}
                                    </option>

                                    {schools.map((schoolOption) => (
                                        <option key={schoolOption.id} value={schoolOption.id}>
                                            {schoolOption.name}
                                        </option>
                                    ))}
                                </select>

                                {schoolsError && (
                                    <p role="alert" className="inspection-modal__error-text">
                                        Could not load schools from DHIS2.
                                    </p>
                                )}

                                {!loadingSchools && !schoolsError && schools.length === 0 && (
                                    <p className="inspection-modal__empty">
                                        No schools were found in this district.
                                    </p>
                                )}
                            </div>

                            {/* Location */}
                            {selectedSchool && (
                                <div className="inspection-modal__location">
                                    <span className="inspection-modal__location-icon">📍</span>
                                    <span>
                                        Location: {selectedSchool.location || "Unknown"}
                                    </span>
                                </div>
                            )}

                            {/* Previous inspections */}
                            <div className="inspection-modal__history">
                                <strong className="inspection-modal__history-title">
                                    Last inspection
                                </strong>
                                <p className="inspection-modal__history-text">
                                    Previous inspection history will be displayed here.
                                </p>
                            </div>

                            {/* Inspection type */}
                            <fieldset className="inspection-modal__type-field">
                                <legend className="inspection-modal__label inspection-modal__type-label">
                                    Inspection type
                                </legend>

                                <div className="inspection-modal__type-grid">
                                    {inspectionTypes.map((type) => {
                                        const selected = inspectionType === type.id;

                                        return (
                                            <button
                                                key={type.id}
                                                type="button"
                                                onClick={() => setInspectionType(type.id)}
                                                aria-pressed={selected}
                                                className={`inspection-modal__type-button ${
                                                    selected ? "inspection-modal__type-button--selected" : ""
                                                }`}
                                            >
                                                <strong className="inspection-modal__type-title">
                                                    {INSPECTION_TYPE_LABELS[type.id]}
                                                </strong>
                                                <span className="inspection-modal__type-description">
                                                    {type.description}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </fieldset>
                        </>
                    )}

                    {/* Date and time */}
                    <div className="inspection-modal__date-time">
                        <div>
                            <label htmlFor="schedule-date" className="inspection-modal__label">
                                <span className="inspection-modal__date-icon" aria-hidden="true">▦</span> Date
                            </label>
                            <input
                                id="schedule-date"
                                type="date"
                                value={inspectionDate}
                                onChange={(e) => setInspectionDate(e.target.value)}
                                min={today}
                                max={isFollowUp ? followUp.deadline : undefined}
                                required
                                className="inspection-modal__input"
                            />
                        </div>

                        <div>
                            <label htmlFor="schedule-time" className="inspection-modal__label">
                                <span className="inspection-modal__time-icon" aria-hidden="true">◷</span> Time
                            </label>
                            <select
                                id="schedule-time"
                                value={inspectionTime}
                                onChange={(e) => setInspectionTime(e.target.value)}
                                className="inspection-modal__input"
                                required
                            >
                                {availableTimes.map((time) => (
                                    <option key={time} value={time}>{time}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {validationMessage && (
                        <p
                            role="alert"
                            className="inspection-modal__submit-message inspection-modal__submit-message--error"
                        >
                            {validationMessage}
                        </p>
                    )}
                </form>
            </ModalContent>

            <ModalActions>
                <Button onClick={handleClose} disabled={submitting}>
                    Cancel
                </Button>

                <Button
                    primary
                    type="submit"
                    form="inspection-form"
                    disabled={
                        loadingSchools ||
                        Boolean(schoolsError) ||
                        schools.length === 0 ||
                        submitting
                    }
                >
                    {submitting ? "Adding..." : "Add to plan"}
                </Button>
            </ModalActions>
        </Modal>
    );
}