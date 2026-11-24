import { useEffect, useState } from "react";

// Date helpers. DHIS2 dates are text like "2026-09-15",
// and text in that order sorts and compares (<, >) the same way as the dates do.

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-09-15" -> milliseconds at midnight UTC, so every day is exactly 24 hours long
function toTime(date) {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

// Today as "2026-11-17". Uses the local date: toISOString() gives the UTC date,
// which can still be yesterday late in the evening.
export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// 0 for today, 7 for a week from now, -5 for five days ago
export function daysFromToday(date) {
  return Math.round((toTime(date.slice(0, 10)) - toTime(today())) / DAY_MS);
}

// "Tue 17 Nov"
export function niceDate(date) {
  const d = new Date(toTime(date.slice(0, 10)));
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

// "Tue 15 Sep 2026"
export function longDate(date) {
  return `${niceDate(date)} ${date.slice(0, 4)}`;
}

// For a planned visit: "Today", "Tomorrow", "In 7 days", "1 day late", "5 days late"
export function whenText(date) {
  const days = daysFromToday(date);
  if (days === 0) {
    return "Today";
  }
  if (days === 1) {
    return "Tomorrow";
  }
  if (days > 1) {
    return `In ${days} days`;
  }
  return days === -1 ? "1 day late" : `${-days} days late`;
}

// "today", "yesterday", "12 days ago", "2 months ago".
// null for a date in the future, which has no "ago": callers then show the date on its own.
export function timeAgo(date) {
  const days = -daysFromToday(date);
  if (days < 0) {
    return null;
  }
  if (days === 0) {
    return "today";
  }
  if (days === 1) {
    return "yesterday";
  }
  if (days < 31) {
    return `${days} days ago`;
  }
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

// The date n months later, as "2027-03-15". 31 Aug + 6 months is 28 Feb, not 3 Mar.
export function addMonths(date, n) {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  const result = new Date(Date.UTC(year, month - 1 + n, day));
  // The month was too short, so the date ran into the next month. Use the last day instead.
  if (result.getUTCDate() !== day) {
    result.setUTCDate(0);
  }
  return result.toISOString().slice(0, 10);
}

// time (uses hooks), updates every 30s
export function useNow() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function formatDate(d) {
  return d.toLocaleDateString("sv-SE");
}

export function formatTime(d) {
  return d.toTimeString().slice(0, 5);
}
