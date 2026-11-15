import React from "react";
import { SingleSelectField, SingleSelectOption } from "@dhis2/ui";

export function Filter({ label, options, selected, onChange, inputWidth = "200px" }) {
  return (
    <SingleSelectField
      dense
      prefix={label}
      inputWidth={inputWidth}
      selected={selected}
      onChange={({ selected: value }) => onChange(value)}
    >
      {options.map((option) => (
        <SingleSelectOption
          key={option.value}
          value={option.value}
          label={option.label}
        />
      ))}
    </SingleSelectField>
  );
}