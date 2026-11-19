import React, { useEffect, useState } from "react";
import {
    Modal,
    ModalTitle,
    ModalContent,
    ModalActions,
    Button,
} from "@dhis2/ui";
import "./ScheduleInspectionModal.css";

const DHIS2_BASE_URL = "https://research.im.dhis2.org/in5320g11";
const PROGRAM_UID = "UxK2o06ScIe";
const PROGRAM_STAGE_UID = "eJiBjm9Rl7E";

const inspectionTypes = [
    { id: "Routine", title: "Routine", description: "Full inspection of all areas" },
    { id: "Follow-up", title: "Follow-up", description: "Check progress on agreed priority areas" },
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

export function ScheduleInspectionModal({ open, onClose }) {
    const [school, setSchool] = useState("");
    const [inspectionDate, setInspectionDate] = useState("");
    const [inspectionTime, setInspectionTime] = useState("09:00");
    const [inspectionType, setInspectionType] = useState("Routine");

    const [schools, setSchools] = useState([]);
    const [loadingSchools, setLoadingSchools] = useState(false);
    const [schoolsError, setSchoolsError] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState("");
    const [submitError, setSubmitError] = useState(false);

    // gets schools that have the inspection program
    useEffect(() => {
        if (!open) return;

        const controller = new AbortController();

        const fetchSchools = async () => {
            setLoadingSchools(true);
            setSchoolsError("");

            try {
                const params = new URLSearchParams({
                    fields: "id,displayName,level,parent[displayName]",
                    filter: `programs.id:eq:${PROGRAM_UID}`,
                });

                const response = await fetch(
                    `${DHIS2_BASE_URL}/api/organisationUnits?${params.toString()}`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: { Accept: "application/json" },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        `DHIS2 returned HTTP ${response.status}. Check your login and access.`
                    );
                }

                const data = await response.json();
                const organisationUnits = data.organisationUnits || [];

                organisationUnits.sort((a, b) =>
                    a.displayName.localeCompare(b.displayName, "en")
                );

                setSchools(organisationUnits);
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Could not fetch schools:", error);
                    setSchoolsError(
                        error.message || "Could not fetch schools from DHIS2."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingSchools(false);
                }
            }
        };

        fetchSchools();
        return () => controller.abort();
    }, [open]);

    const selectedSchool = schools.find(
        (schoolOption) => schoolOption.id === school
    );

    // Create and submit school inspection event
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

        const inspectionDateTime = `${inspectionDate}T${inspectionTime}:00.000`;

        const payload = {
            events: [
                // Both occurredAt and scheduledAt are required by DHIS2.
                // FollowUp is read-only and is therefore not included.
                {
                    program: PROGRAM_UID,
                    programStage: PROGRAM_STAGE_UID,
                    orgUnit: school,
                    status: "SCHEDULE",
                    occurredAt: inspectionDateTime,
                    scheduledAt: inspectionDateTime,
                    dataValues: [],
                },
            ],
        };

        try {
            console.log("Sending event to DHIS2:", payload);

            const response = await fetch(
                `${DHIS2_BASE_URL}/api/tracker?async=false`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const responseData = await response.json().catch(() => null);
            console.log("DHIS2 response:", responseData);

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}: ${JSON.stringify(responseData, null, 2)}`
                );
            }

            // DHIS2 import status
            const importStatus = responseData?.status;
            const importError =
                responseData?.message ||
                responseData?.description ||
                responseData?.importSummaries?.[0]?.description;

            if (
                importStatus === "ERROR" ||
                importStatus === "WARNING" ||
                responseData?.importSummaries?.some(
                    (summary) => summary.status === "ERROR"
                )
            ) {
                throw new Error(
                    importError || "DHIS2 could not import the event."
                );
            }

            setSubmitMessage("Inspection successfully added to DHIS2!");
            setSubmitError(false);

            // empty schema
            setSchool("");
            setInspectionDate("");
            setInspectionTime("09:00");
            setInspectionType("Routine");

            // close after showing user message
            setTimeout(() => {
                onClose();
                setSubmitMessage("");
            }, 1200);
        } catch (error) {
            console.error("Could not create inspection:", error);
            setSubmitError(true);
            setSubmitMessage(
                error.message || "Could not create inspection in DHIS2."
            );
        } finally {
            setSubmitting(false);
        }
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
                                    {schoolOption.displayName}
                                </option>
                            ))}
                        </select>

                        {schoolsError && (
                            <p role="alert" className="inspection-modal__error-text">
                                {schoolsError}
                            </p>
                        )}

                        {!loadingSchools && !schoolsError && schools.length === 0 && (
                            <p className="inspection-modal__empty">
                                No schools were found for this program.
                            </p>
                        )}
                    </div>

                    {/* Location */}
                    {selectedSchool && (
                        <div className="inspection-modal__location">
                            <span className="inspection-modal__location-icon">📍</span>
                            <span>
                                Location: {selectedSchool.parent?.displayName || "Unknown"}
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
                                            {type.title}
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
                    {submitMessage && (
                        <p
                            role={submitError ? "alert" : "status"}
                            className={`inspection-modal__submit-message ${
                                submitError
                                    ? "inspection-modal__submit-message--error"
                                    : "inspection-modal__submit-message--success"
                            }`}
                        >
                            {submitMessage}
                        </p>
                    )}
                </form>
            </ModalContent>

            <ModalActions>
                <Button onClick={onClose} disabled={submitting}>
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