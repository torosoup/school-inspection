
import React, { useEffect, useState } from "react";
import {
    Modal,
    ModalTitle,
    ModalContent,
    ModalActions,
    Button,
} from "@dhis2/ui";

const DHIS2_BASE_URL = "https://research.im.dhis2.org/in5320g11";
const PROGRAM_UID = "UxK2o06ScIe";
const PROGRAM_STAGE_UID = "eJiBjm9Rl7E";

const inspectionTypes = [
    {
        id: "Routine",
        title: "Routine",
        description: "Full inspection of all areas",
    },
    {
        id: "Follow-up",
        title: "Follow-up",
        description: "Check progress on agreed priority areas",
    },
];

const availableTimes = [
    "08:00", "08:30", "09:00", "09:30",
    "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30",
    "16:00",
];

// Bruk lokal dato, ikke UTC-dato.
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

    // Hent skoler som er tilknyttet School Inspection-programmet.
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
                        headers: {
                            Accept: "application/json",
                        },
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

    // Opprett en ny planlagt inspeksjon i DHIS2.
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
        
        const inspectionDateTime =
            `${inspectionDate}T${inspectionTime}:00.000`;

        const payload = {
            events: [
                // You have to have both occured at and scheduled at
                // for DHIS2 to accept. FollowUp is field we read-only access
                // so it is not in the payload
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

            // DHIS2 kan returnere HTTP 200 selv om importen feilet.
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

            // Tøm skjemaet etter vellykket opprettelse.
            setSchool("");
            setInspectionDate("");
            setInspectionTime("09:00");
            setInspectionType("Routine");

            // Lukk modalen etter en kort pause, slik at brukeren
            // rekker å se bekreftelsen.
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

    const inputStyle = {
        display: "block",
        width: "100%",
        boxSizing: "border-box",
        padding: "8px 10px",
        marginTop: "5px",
        border: "1px solid #a0aec0",
        borderRadius: "5px",
        backgroundColor: "#f8fafc",
        color: "#1f2937",
        fontSize: "14px",
    };

    const labelStyle = {
        display: "block",
        fontWeight: 600,
        color: "#4a5568",
        fontSize: "14px",
    };

    return (
        <Modal onClose={onClose}>
            <ModalTitle>
                <span style={{ fontSize: "24px", fontWeight: 500 }}>
                    Plan inspection
                </span>
            </ModalTitle>

            <ModalContent>
                <p
                    style={{
                        color: "#526078",
                        fontSize: "14px",
                        marginTop: "0",
                        marginBottom: "10px",
                    }}
                >
                    Add a school visit to your plan. You can change it later
                </p>

                <form id="inspection-form" onSubmit={handleSubmit}>
                    {/* School */}
                    <div style={{ marginBottom: "12px" }}>
                        <label style={labelStyle}>
                            School
                        </label>

                        <select
                            value={school}
                            onChange={(e) => setSchool(e.target.value)}
                            required
                            disabled={loadingSchools || Boolean(schoolsError)}
                            style={inputStyle}
                        >
                            <option value="">
                                {loadingSchools
                                    ? "Loading schools..."
                                    : "Select school"}
                            </option>

                            {schools.map((schoolOption) => (
                                <option
                                    key={schoolOption.id}
                                    value={schoolOption.id}
                                >
                                    {schoolOption.displayName}
                                </option>
                            ))}
                        </select>

                        {schoolsError && (
                            <p
                                role="alert"
                                style={{
                                    color: "red",
                                    fontSize: "13px",
                                    marginTop: "6px",
                                }}
                            >
                                {schoolsError}
                            </p>
                        )}

                        {!loadingSchools &&
                            !schoolsError &&
                            schools.length === 0 && (
                                <p style={{ fontSize: "13px" }}>
                                    No schools were found for this program.
                                </p>
                            )}
                    </div>

                    {/* Location */}
                    {selectedSchool && (
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "7px",
                                color: "#526078",
                                fontSize: "14px",
                                marginBottom: "16px",
                            }}
                        >
                            <span style={{ fontSize: "19px" }}>📍</span>
                            <span>
                                Location:{" "}
                                {selectedSchool.parent?.displayName || "Unknown"}
                            </span>
                        </div>
                    )}

                    {/* Previous inspections */}
                    <div
                        style={{
                            backgroundColor: "#e7edf3",
                            borderRadius: "5px",
                            padding: "10px 12px",
                            marginBottom: "16px",
                            color: "#526078",
                            fontSize: "14px",
                        }}
                    >
                        <strong style={{ display: "block", marginBottom: "6px" }}>
                            Last inspection
                        </strong>

                        <p style={{ margin: "0" }}>
                            Previous inspection history will be displayed here.
                        </p>
                    </div>

                    {/* Inspection type */}
                    <div style={{ marginBottom: "14px" }}>
                        <label
                            style={{
                                ...labelStyle,
                                marginBottom: "8px",
                            }}
                        >
                            Inspection type
                        </label>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "16px",
                            }}
                        >
                            {inspectionTypes.map((type) => {
                                const selected = inspectionType === type.id;

                                return (
                                    <button
                                        key={type.id}
                                        type="button"
                                        onClick={() => setInspectionType(type.id)}
                                        aria-pressed={selected}
                                        style={{
                                            textAlign: "left",
                                            padding: "12px",
                                            minHeight: "76px",
                                            border: selected
                                                ? "2px solid #168bfa"
                                                : "1px solid #a0aec0",
                                            borderRadius: "5px",
                                            backgroundColor: selected
                                                ? "#e2f2ff"
                                                : "#ffffff",
                                            color: "#526078",
                                            cursor: "pointer",
                                            fontSize: "14px",
                                        }}
                                    >
                                        <strong
                                            style={{
                                                display: "block",
                                                marginBottom: "5px",
                                            }}
                                        >
                                            {type.title}
                                        </strong>

                                        {type.description}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Date and time */}
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "12px",
                        }}
                    >
                        <div>
                            <label style={labelStyle}>
                                <span style={{ fontSize: "17px" }}>▦</span>
                                {" "}Date
                            </label>

                            <input
                                type="date"
                                value={inspectionDate}
                                onChange={(e) =>
                                    setInspectionDate(e.target.value)
                                }
                                min={today}
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>
                                <span style={{ fontSize: "17px" }}>◷</span>
                                {" "}Time
                            </label>

                            <select
                                value={inspectionTime}
                                onChange={(e) =>
                                    setInspectionTime(e.target.value)
                                }
                                style={inputStyle}
                                required
                            >
                                {availableTimes.map((time) => (
                                    <option key={time} value={time}>
                                        {time}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* API response message */}
                    {submitMessage && (
                        <p
                            role={submitError ? "alert" : "status"}
                            style={{
                                marginTop: "14px",
                                marginBottom: "0",
                                fontSize: "14px",
                                color: submitError ? "#c53030" : "#25834a",
                                fontWeight: 600,
                            }}
                        >
                            {submitMessage}
                        </p>
                    )}
                </form>
            </ModalContent>

            <ModalActions>
                <Button
                    onClick={onClose}
                    disabled={submitting}
                >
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