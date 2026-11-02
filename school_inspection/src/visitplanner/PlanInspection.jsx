import React, { useState } from "react";
import { Button, Input, SingleSelect, SingleSelectOption } from "@dhis2/ui";
import classes from "./VisitPlanner.module.css";
import { INSPECTION_TYPES, LOCATIONS, SCHOOLS } from "./mockData";

// Etikett + felt i planleggingslinja
function PlanField({ label, children }) {
  return (
    <div className={classes.planField}>
      <span className={classes.planLabel}>{label}:</span>
      <div className={classes.planControl}>{children}</div>
    </div>
  );
}

// Bunnlinja: planlegg en ny inspeksjon
export function PlanInspection({ selectedSchool, onSelectSchool }) {
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const canPlan = location && selectedSchool && type && date && time;

  function onPlan() {
    // TODO: erstatt med useDataMutation mot API-et
    console.log("Plan inspection", {
      location,
      school: selectedSchool,
      type,
      date,
      time,
    });
  }

  return (
    <section className={classes.planSection}>
      <h3 className={classes.planTitle}>Plan inspection</h3>
      <div className={classes.planBar}>
        <PlanField label="Location">
          <SingleSelect
            dense
            placeholder="A location"
            selected={location}
            onChange={({ selected }) => setLocation(selected)}
          >
            {LOCATIONS.map((l) => (
              <SingleSelectOption key={l} label={l} value={l} />
            ))}
          </SingleSelect>
        </PlanField>

        <PlanField label="School">
          <SingleSelect
            dense
            placeholder="Select school"
            selected={selectedSchool?.id ?? ""}
            onChange={({ selected }) =>
              onSelectSchool(SCHOOLS.find((s) => s.id === selected) ?? null)
            }
          >
            {SCHOOLS.map((s) => (
              <SingleSelectOption key={s.id} label={s.name} value={s.id} />
            ))}
          </SingleSelect>
        </PlanField>

        <PlanField label="Type">
          <SingleSelect
            dense
            placeholder="Select type"
            selected={type}
            onChange={({ selected }) => setType(selected)}
          >
            {INSPECTION_TYPES.map((t) => (
              <SingleSelectOption key={t} label={t} value={t} />
            ))}
          </SingleSelect>
        </PlanField>

        <PlanField label="Date">
          <Input
            dense
            type="date"
            value={date}
            onChange={({ value }) => setDate(value)}
          />
        </PlanField>

        <PlanField label="Time">
          <Input
            dense
            type="time"
            value={time}
            onChange={({ value }) => setTime(value)}
          />
        </PlanField>

        <Button primary disabled={!canPlan} onClick={onPlan}>
          Plan
        </Button>
      </div>
    </section>
  );
}
