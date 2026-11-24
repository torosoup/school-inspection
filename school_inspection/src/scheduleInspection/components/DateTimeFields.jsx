import React, { useState } from "react";
import {
    CalendarInput,
    colors,
    IconCalendar16,
    IconClock16,
    Required,
    SingleSelect,
    SingleSelectOption,
} from "@dhis2/ui";
import { today } from "../../inspection/dates";
import fieldClasses from "./Field.module.css";
import classes from "./DateTimeFields.module.css";

const TIMES = [
    "08:00", "08:30", "09:00", "09:30",
    "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30",
    "16:00",
];

// Choosing the date and time. maxDate is optional, like a follow-up's deadline.
// dateHint is an optional line under the date, like the latest date for a follow-up.
// The labels are our own, since DHIS2's field labels can't hold an icon.
export function DateTimeFields({ date, time, maxDate, dateHint, onDateChange, onTimeChange }) {
    // The date shown in the field, also when it's invalid. The modal only gets valid dates.
    const [shownDate, setShownDate] = useState(date);
    // DHIS2's check of the chosen date, like "less than the minimum allowed date"
    const [dateValidation, setDateValidation] = useState(null);

    // result is null when the date is cleared.
    // An invalid date is passed on as "", so the form's required check stops the submit.
    function handleDateSelect(result) {
        const validation = result ? result.validation : null;
        setShownDate(result ? result.calendarDateString : "");
        setDateValidation(validation);

        if (!result || validation?.error) {
            onDateChange("");
        } else {
            onDateChange(result.calendarDateString);
        }
    }

    return (
        <div className={classes.row}>
            <div className={`${classes.field} ${classes.dateInput}`}>
                {/* CalendarInput gets its id from name, so htmlFor links the label */}
                <label htmlFor="schedule-date" className={fieldClasses.label}>
                    <IconCalendar16 color={colors.grey700} />
                    Date
                    <Required />
                </label>
                <CalendarInput
                    calendar="gregory"
                    name="schedule-date"
                    label={undefined}
                    readOnly
                    date={shownDate}
                    minDate={today()}
                    maxDate={maxDate}
                    strictValidation
                    error={dateValidation?.error}
                    validationText={dateValidation?.validationText}
                    onDateSelect={handleDateSelect}
                />
                {dateHint && <p className={classes.hint}>{dateHint}</p>}
            </div>

            <div className={classes.field}>
                {/* SingleSelect isn't a native field, so this label can't be linked to it */}
                <span className={fieldClasses.label}>
                    <IconClock16 color={colors.grey700} />
                    Time
                    <Required />
                </span>
                <SingleSelect selected={time} onChange={({ selected }) => onTimeChange(selected)}>
                    {TIMES.map((option) => (
                        <SingleSelectOption key={option} value={option} label={option} />
                    ))}
                </SingleSelect>
            </div>
        </div>
    );
}
