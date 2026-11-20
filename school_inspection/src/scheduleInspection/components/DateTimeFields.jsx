import React from "react";
import { today } from "../../inspection/dates";

const TIMES = [
    "08:00", "08:30", "09:00", "09:30",
    "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30",
    "16:00",
];

// Choosing the date and time. maxDate is optional, like a follow-up's deadline.
export function DateTimeFields({ date, time, maxDate, onDateChange, onTimeChange }) {
    return (
        <div className="inspection-modal__date-time">
            <div>
                <label htmlFor="schedule-date" className="inspection-modal__label">
                    <span className="inspection-modal__date-icon" aria-hidden="true">▦</span> Date
                </label>
                <input
                    id="schedule-date"
                    type="date"
                    value={date}
                    onChange={(e) => onDateChange(e.target.value)}
                    min={today()}
                    max={maxDate}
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
                    value={time}
                    onChange={(e) => onTimeChange(e.target.value)}
                    className="inspection-modal__input"
                    required
                >
                    {TIMES.map((option) => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
            </div>
        </div>
    );
}
