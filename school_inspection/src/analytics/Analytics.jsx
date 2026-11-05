import React from 'react'
import classes from "./Analytics.module.css";
import {
  Button
} from "@dhis2/ui";
import { Essential } from './components/essential/Essential';
import { OverTimeChart } from './components/over_time/OverTimeChart';
import { ThresholdChart } from './components/threshold/ThresholdChart';

export function Analytics() {
	return (
		<>
		<div>
			<h1 className={classes.title}>Inspection Analytics</h1>
			<Button>Change school</Button>
			<Button>Create report for head teacher</Button>
		</div>

		<div className={classes.subtitle}>
			<span><b>District:</b></span>
			<span><b>Last inspection:</b></span>
			<span><b>Completed:</b></span>
		</div>

		<Essential/>
		<OverTimeChart/>
		<ThresholdChart/>

		</>
	);
}
