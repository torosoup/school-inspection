import React from 'react'
import classes from "./OverTimeChart.module.css";
import {
  Card
} from "@dhis2/ui";


export function OverTimeChart() {
    return (
        <div className={classes.container}>
            <Card>
                <h2>Condition over time</h2>
            </Card>
        </div>
    )
}