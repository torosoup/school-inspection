import React from "react";

// Choosing a school, with its location below
export function SchoolField({ schools, loading, error, value, onChange }) {
    const selectedSchool = schools.find((school) => school.id === value);

    return (
        <>
            <div className="inspection-modal__field">
                <label htmlFor="schedule-school" className="inspection-modal__label">School</label>

                <select
                    id="schedule-school"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    required
                    disabled={loading || Boolean(error)}
                    className="inspection-modal__input"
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
                    <p role="alert" className="inspection-modal__error-text">
                        Could not load schools from DHIS2.
                    </p>
                )}

                {!loading && !error && schools.length === 0 && (
                    <p className="inspection-modal__empty">
                        No schools were found in this district.
                    </p>
                )}
            </div>

            {selectedSchool && (
                <div className="inspection-modal__location">
                    <span className="inspection-modal__location-icon">📍</span>
                    <span>Location: {selectedSchool.location || "Unknown"}</span>
                </div>
            )}
        </>
    );
}
