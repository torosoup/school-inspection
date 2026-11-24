import React from "react";
import { Button, Card } from "@dhis2/ui";
import { DISTRICT } from "../../../api/constants";
import { latestCompleted } from "../../../api/inspections/helpers";
import { Table } from "../../../components/Table";
import { niceDate, today } from "../../../utils/dates";
import classes from "./UpcomingTab.module.css";

// Up to this many visits show as cards. More than this show as a table.
const MAX_CARDS = 3;

// "09:00 · Routine"
function meta(row) {
  return `${row.inspection.time} · ${row.type}`;
}

function StartButton({ row, large = false, onStart }) {
  return (
    <Button primary large={large} onClick={() => onStart(row)}>
      Start inspection
    </Button>
  );
}

// One visit today: a wide card, with useful facts in the space
function OneVisit({ row, inspections, onStart }) {
  const last = latestCompleted(inspections, row.inspection.schoolId);
  return (
    <Card>
      <div className={classes.cardOne}>
        <div className={classes.details}>
          <p className={classes.meta}>{meta(row)}</p>
          <p className={classes.school}>{row.school}</p>
          <ul className={classes.facts}>
            <li>
              District: <strong>{DISTRICT.name}</strong>
            </li>
            <li>
              Last inspection:{" "}
              <strong>
                {last ? `${niceDate(last.date)} ${last.date.slice(0, 4)}` : "None yet"}
              </strong>
            </li>
          </ul>
        </div>
        <StartButton row={row} large onStart={onStart} />
      </div>
    </Card>
  );
}

// Today's visits, sorted by time. The layout depends on how many there are.
export function TodayVisits({ rows, nextRow, inspections, onStart }) {
  let content;

  if (rows.length === 0) {
    content = (
      <p className={classes.nothing}>
        No visits planned for {niceDate(today())}.{" "}
        {nextRow
          ? `The next one is ${nextRow.school} on ${niceDate(nextRow.date)}.`
          : "Nothing else is planned yet."}
      </p>
    );
  } else if (rows.length === 1) {
    content = <OneVisit row={rows[0]} inspections={inspections} onStart={onStart} />;
  } else if (rows.length <= MAX_CARDS) {
    content = (
      <div className={classes.cards}>
        {rows.map((row) => (
          <Card key={row.id}>
            <div className={classes.card}>
              <p className={classes.meta}>{meta(row)}</p>
              <p className={classes.school}>{row.school}</p>
              <div>
                <StartButton row={row} onStart={onStart} />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  } else {
    // Many visits on one day: a compact table instead of a wall of cards
    const columns = [
      { key: "time", label: "Time", render: (row) => row.inspection.time },
      { key: "school", label: "Schools" },
      { key: "type", label: "Type" },
      {
        key: "action",
        label: "",
        cellAlign: "right",
        render: (row) => <StartButton row={row} onStart={onStart} />,
      },
    ];
    content = (
      <div className={classes.todayTable}>
        <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
      </div>
    );
  }

  return (
    <>
      <div className={classes.sectionHead}>
        <h2 className={classes.sectionTitle}>Today, {niceDate(today())}</h2>
        <span className={classes.muted}>
          {rows.length === 1 ? "1 visit" : `${rows.length} visits`}
        </span>
      </div>
      {content}
    </>
  );
}
