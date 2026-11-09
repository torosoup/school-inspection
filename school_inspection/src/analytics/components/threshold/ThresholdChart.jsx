import React from 'react'
import classes from "./ThresholdChart.module.css";
import {
  Card
} from "@dhis2/ui";


export function ThresholdChart({ schoolId }) {
    return (
        <div className={classes.container}>
            <Card>
                <h2 className={classes.title} >Aganist minimum standard</h2>
            </Card>
        </div>
    )
}