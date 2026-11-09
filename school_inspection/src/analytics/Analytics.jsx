import React from 'react'
import { useState } from 'react';
import classes from "./Analytics.module.css";
import {
  DropdownButton,
  Button,
  FlyoutMenu,
  MenuItem
} from "@dhis2/ui";
import { Essential } from './components/essential/Essential';
import { OverTimeCard } from './components/over_time/OverTimeChart';
import { ThresholdCard } from './components/threshold/ThresholdChart';
import { SCHOOLS, DISTRICT, dummyInspections, latestCompleted, inspectionsForSchool } from '../api/dummyData'

const schools = [
	{ label:"Albion LBS", id:SCHOOLS.albion },
	{ label:"Atta Awun Islamic LBS", id:SCHOOLS.attaAwun },
	{ label:"Bethel LBS", id:SCHOOLS.bethel },
]


export function Analytics() {
	const [school, setSchool] = useState(schools[0])
	const [menuOpen, setMenuOpen] = useState(false)
	const lastInspection = latestCompleted(dummyInspections, school.id)
	const completedCount = inspectionsForSchool(dummyInspections, school.id)
    .filter((i) => i.status === 'COMPLETED')
    .length

	return (
		<>
		<div>
			<h1 className={classes.title}>Inspection Analytics: {school.label}</h1>
			<DropdownButton
					open = { menuOpen }
					onClick={({ open }) => setMenuOpen(open) }
					component={
						<FlyoutMenu>
							{Object.values(schools).map((school) => (
								<MenuItem
									key={school.label}
									label={school.label}
									onClick={() => {
										setSchool(school)
										setMenuOpen(false)
									}}
								/>
							))}
						</FlyoutMenu>
					}
			>
				Change school
			</DropdownButton>
			<Button>Create report for head teacher</Button>
		</div>

		<div className={classes.subtitle}>
			<span><b>District: </b>{ DISTRICT.name } </span>
			<span><b>Last inspection:</b> {lastInspection ? lastInspection.date : 'None'} </span>
			<span><b>Completed:</b> {completedCount}</span>
		</div>

		<Essential schoolId={school.id}/>
		<OverTimeCard schoolId={school.id}/>
		<ThresholdCard schoolId={school.id}/>

		</>
	);
}
