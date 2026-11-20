import React from "react";
import fieldClasses from "./Field.module.css";
import classes from "./SchoolField.module.css";

// Choosing a school, with its location below
export function SchoolField({ schools, loading, error, value, onChange }) {
    const selectedSchool = schools.find((school) => school.id === value);

    return (
        <>
            <div className={classes.field}>
                <label htmlFor="schedule-school" className={fieldClasses.label}>School</label>

                <select
                    id="schedule-school"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    required
                    disabled={loading || Boolean(error)}
                    className={fieldClasses.input}
                >
                    <option value="">
                        {loading ? "Loading schools..." : "Select school"}
                    </option>

                    {schools.map((school) => (
                        <option key={school.id} value={school.id}>
                            {school.name}
                        </option>
                    ))}
                </select>

                {error && (
                    <p role="alert" className={classes.error}>
                        Could not load schools from DHIS2.
                    </p>
                )}

                {!loading && !error && schools.length === 0 && (
                    <p className={classes.empty}>
                        No schools were found in this district.
                    </p>
                )}
            </div>

            {selectedSchool && (
                <div className={classes.location}>
                    <span className={classes.locationIcon}>📍</span>
                    <span>Location: {selectedSchool.location || "Unknown"}</span>
                </div>
            )}
        </>
    );
}
