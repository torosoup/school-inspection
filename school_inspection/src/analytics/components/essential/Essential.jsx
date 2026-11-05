import React from 'react'
import classes from "./Essential.module.css";
import {
  Card
} from "@dhis2/ui";


export function Essential() {
    return (
        <div className={classes.container}>
            <Card>
                <h2>Essential facilities</h2>
            </Card>
        </div>
    )
}