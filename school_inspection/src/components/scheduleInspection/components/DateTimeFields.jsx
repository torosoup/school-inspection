import React from "react";
import {
  CalendarInput,
  colors,
  IconCalendar16,
  IconClock16,
  Required,
  SingleSelect,
  SingleSelectOption,
} from "@dhis2/ui";
import { today } from "../../../utils/dates";
import fieldClasses from "./Field.module.css";
import classes from "./DateTimeFields.module.css";

const TIMES = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
];

// Choosing the date and time. maxDate is optional, like a follow-up's deadline: the calendar
// greys out the days after it. dateError is the form's message about the date, or "".
// dateHint is an optional line under the date, like the latest date for a follow-up.
// The labels are our own, since DHIS2's field labels can't hold an icon.
export function DateTimeFields({
  date,
  time,
  maxDate,
  dateError,
  dateHint,
  onDateChange,
  onTimeChange,
}) {
  // result is null when the date is cleared. The form checks the date and gives the message.
  function handleDateSelect(result) {
    onDateChange(result ? result.calendarDateString : "");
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
          date={date}
          minDate={today()}
          maxDate={maxDate}
          error={Boolean(dateError)}
          validationText={dateError}
          onDateSelect={handleDateSelect}
        />
        {dateHint && !dateError && <p className={classes.hint}>{dateHint}</p>}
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
