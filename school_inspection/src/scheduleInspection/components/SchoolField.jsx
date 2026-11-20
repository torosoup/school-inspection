import React from "react";
import { colors, IconLocation16, SingleSelectField, SingleSelectOption } from "@dhis2/ui";
import classes from "./SchoolField.module.css";

// Choosing a school, with its location below
export function SchoolField({ schools, loading, error, value, onChange }) {
    const selectedSchool = schools.find((school) => school.id === value);

    return (
        <>
            <div className={classes.field}>
                <SingleSelectField
                    label="School"
                    required
                    placeholder="Select school"
                    selected={value}
                    onChange={({ selected }) => onChange(selected)}
                    loading={loading}
                    disabled={loading || Boolean(error)}
                    error={Boolean(error)}
                    validationText={error ? "Could not load schools from DHIS2." : undefined}
                    empty="No schools in this district have the inspection program."
                >
                    {schools.map((school) => (
                        <SingleSelectOption key={school.id} value={school.id} label={school.name} />
                    ))}
                </SingleSelectField>
            </div>

            {selectedSchool && (
                <div className={classes.location}>
                    <IconLocation16 color={colors.grey700} />
                    <span>Location: {selectedSchool.location || "Unknown"}</span>
                </div>
            )}
        </>
    );
}
