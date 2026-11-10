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
import { DISTRICT } from '../api/constants'
import { useSchools } from '../api/schools'
import { useInspections, latestCompleted, inspectionsForSchool } from '../api/inspections'


export function Analytics() {
	const { schools, loading: schoolsLoading, error: schoolsError } = useSchools()
	const { inspections, loading: inspectionsLoading, error: inspectionsError } = useInspections()
	const [schoolId, setSchoolId] = useState(null)
	const [menuOpen, setMenuOpen] = useState(false)

	const error = schoolsError || inspectionsError
	if (error) {
		return <p>Could not load data: {error.message}</p>
	}
	if (schoolsLoading || inspectionsLoading) {
		return <p>Loading...</p>
	}

	// Until a school is picked, show the first one
	const school = schools.find((s) => s.id === schoolId) ?? schools[0]
	if (!school) {
		return <p>No schools found in {DISTRICT.name}.</p>
	}

	const lastInspection = latestCompleted(inspections, school.id)
	const completedCount = inspectionsForSchool(inspections, school.id)
		.filter((i) => i.status === 'COMPLETED')
		.length

	return (
		<>
		<div>
			<h1 className={classes.title}>Inspection Analytics: {school.name}</h1>
			<DropdownButton
					open = { menuOpen }
					onClick={({ open }) => setMenuOpen(open) }
					component={
						<FlyoutMenu maxHeight="400px">
							{schools.map((s) => (
								<MenuItem
									key={s.id}
									label={s.name}
									onClick={() => {
										setSchoolId(s.id)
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

		<Essential inspections={inspections} schoolId={school.id}/>
		<OverTimeCard inspections={inspections} schoolId={school.id}/>
		<ThresholdCard inspections={inspections} schoolId={school.id}/>

		</>
	);
}
