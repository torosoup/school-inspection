import React, { useState } from "react";
import {
    Modal,
    ModalTitle,
    ModalContent,
    ModalActions,
    Button,
} from "@dhis2/ui";
import { useSchools } from "../api/schools";
import { useCreateInspection } from "../api/events";
import {
    INSPECTION_TYPE_LABELS,
    useInspectionTypes,
} from "../api/dataStore/inspectionTypes";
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

// Helper for ScheduleInspectionModal: the error to show after a failed submit
function getFailureMessage(createError, typeError) {
    if (createError) return "Could not add the inspection to DHIS2.";
    if (typeError) return "The inspection was added, but its type could not be saved.";
    return "";
}

export function ScheduleInspectionModal({ open, onClose }) {
    const [school, setSchool] = useState("");
    const [inspectionDate, setInspectionDate] = useState("");
    const [inspectionTime, setInspectionTime] = useState("09:00");
    const [inspectionType, setInspectionType] = useState("ROUTINE");

    const {
        schools,
        loading: loadingSchools,
        error: schoolsError,
    } = useSchools();

    const { createInspection, createError } = useCreateInspection();
    const { setType, saveError: typeError } = useInspectionTypes();

    const [submitting, setSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState("");
    const [submitError, setSubmitError] = useState(false);

    // createInspection and setType never finish when they fail, so their errors end the submit
    const busy = submitting && !createError && !typeError;
    const failureMessage = getFailureMessage(createError, typeError);
    const message = failureMessage || submitMessage;
    const isError = Boolean(failureMessage) || submitError;

    const selectedSchool = schools.find(
        (schoolOption) => schoolOption.id === school
    );

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!school || !inspectionDate || !inspectionTime) {
            setSubmitError(true);
            setSubmitMessage("Please fill in all required fields.");
            return;
        }

        setSubmitting(true);
        setSubmitMessage("");
        setSubmitError(false);

        try {
            const id = await createInspection({
                schoolId: school,
                date: inspectionDate,
                time: inspectionTime,
            });
            await setType(id, inspectionType);
        } catch (error) {
            // Only the ID check throws
            console.error("Could not create inspection:", error);
            setSubmitError(true);
            setSubmitMessage("Could not add the inspection to DHIS2.");
            setSubmitting(false);
            return;
        }

        setSubmitting(false);
        setSubmitMessage("Inspection successfully added to DHIS2!");

        // empty schema
        setSchool("");
        setInspectionDate("");
        setInspectionTime("09:00");
        setInspectionType("ROUTINE");

        // close after showing user message
        setTimeout(() => {
            onClose();
            setSubmitMessage("");
        }, 1200);
    };

    if (!open) return null;

    const today = getLocalDate();

    return (
        <Modal onClose={onClose}>
            <ModalTitle>
                <span className="inspection-modal__title">Plan inspection</span>
            </ModalTitle>

            <ModalContent>
                <p className="inspection-modal__intro">
                    Add a school visit to your plan. You can change it later
                </p>

                <form id="inspection-form" onSubmit={handleSubmit}>
                    {/* School */}
                    <div className="inspection-modal__field">
                        <label className="inspection-modal__label">School</label>

                        <select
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
                    <div className="inspection-modal__type-field">
                        <label className="inspection-modal__label inspection-modal__type-label">
                            Inspection type
                        </label>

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
                    </div>

                    {/* Date and time */}
                    <div className="inspection-modal__date-time">
                        <div>
                            <label className="inspection-modal__label">
                                <span className="inspection-modal__date-icon">▦</span> Date
                            </label>
                            <input
                                type="date"
                                value={inspectionDate}
                                onChange={(e) => setInspectionDate(e.target.value)}
                                min={today}
                                required
                                className="inspection-modal__input"
                            />
                        </div>

                        <div>
                            <label className="inspection-modal__label">
                                <span className="inspection-modal__time-icon">◷</span> Time
                            </label>
                            <select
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

                    {/* API response message */}
                    {message && (
                        <p
                            role={isError ? "alert" : "status"}
                            className={`inspection-modal__submit-message ${
                                isError
                                    ? "inspection-modal__submit-message--error"
                                    : "inspection-modal__submit-message--success"
                            }`}
                        >
                            {message}
                        </p>
                    )}
                </form>
            </ModalContent>

            <ModalActions>
                <Button onClick={onClose} disabled={busy}>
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
                        busy
                    }
                >
                    {busy ? "Adding..." : "Add to plan"}
                </Button>
            </ModalActions>
        </Modal>
    );
}