import React from "react";
import classes from "./Essential.module.css";
import { Card, colors, IconCheckmark16, IconCross16, IconQuestion16, Tag } from "@dhis2/ui";

import { DE } from "../../../../api/constants";

// Which items can be picked, and their display names
const ITEMS = [
  { label: "Electricity", id: DE.electricityAvailable },
  { label: "Handwashing", id: DE.handwashingAvailable },
  { label: "Clean water", id: DE.waterAvailable },
  { label: "Toilets", id: DE.toilets },
  { label: "Anti-bullying policy", id: DE.antiBullying },
];

// inspection is the completed inspection to show
export function Essential({ inspection }) {
  return (
    <div className={classes.container}>
      <Card className={classes.content}>
        <h2 className={classes.title}>Essential facilities</h2>
        <div className={classes.tags}>
          {ITEMS.map((item) => {
            const value = inspection.values[item.id];

            // A grey DHIS2 Tag with an icon and the name, so each facility stands apart
            if (value === undefined) {
              return (
                <Tag key={item.id} icon={<IconQuestion16 color={colors.grey600} />}>
                  {item.label}: no data
                </Tag>
              );
            }

            // true, or a toilet count above 0
            const present = value === true || value > 0;

            return present ? (
              <Tag key={item.id} icon={<IconCheckmark16 color={colors.green600} />}>
                {item.label}
              </Tag>
            ) : (
              <Tag key={item.id} icon={<IconCross16 color={colors.red600} />}>
                {item.label}: missing
              </Tag>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
