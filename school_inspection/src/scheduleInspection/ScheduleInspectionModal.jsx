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
import { today } from "../inspection/dates";
import { PlannedModal } from "./components/PlannedModal";
import { FailedModal } from "./components/FailedModal";
import { FollowUpSummary } from "./components/FollowUpSummary";
import { SchoolField } from "./components/SchoolField";
import { LastInspection } from "./components/LastInspection";
import { TypeField } from "./components/TypeField";
import { DateTimeFields } from "./components/DateTimeFields";
import classes from "./ScheduleInspectionModal.module.css";

// followUp is optional: { schoolId, lastInspected, deadline }.
// With it, the school and type are fixed and only the date and time can be chosen.
export function ScheduleInspectionModal({ open, onClose, followUp, onPlanned }) {
    const [school, setSchool] = useState("");
    const [inspectionDate, setInspectionDate] = useState(today());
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

    // DHIS2 only accepts inspections for schools with the program (rule E1029)
    const schoolsInProgram = schools.filter((schoolOption) => schoolOption.inProgram);

    const selectedSchool = schools.find(
        (schoolOption) => schoolOption.id === schoolId
    );

    function resetForm() {
        setSchool("");
        setInspectionDate(today());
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

    return (
        <Modal onClose={handleClose}>
            <ModalTitle>
                <span className={classes.title}>
                    {isFollowUp ? "Plan follow-up" : "Plan inspection"}
                </span>
            </ModalTitle>

            <ModalContent>
                <p className={classes.intro}>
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
                            <SchoolField
                                schools={schoolsInProgram}
                                loading={loadingSchools}
                                error={schoolsError}
                                value={school}
                                onChange={setSchool}
                            />
                            <LastInspection />
                            <TypeField value={inspectionType} onChange={setInspectionType} />
                        </>
                    )}

                    <DateTimeFields
                        date={inspectionDate}
                        time={inspectionTime}
                        maxDate={isFollowUp ? followUp.deadline : undefined}
                        onDateChange={setInspectionDate}
                        onTimeChange={setInspectionTime}
                    />

                    {validationMessage && (
                        <p
                            role="alert"
                            className={classes.validationMessage}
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