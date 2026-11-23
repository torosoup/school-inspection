import React from 'react'
import { useState } from 'react';
import classes from "./Analytics.module.css";
import {
  DropdownButton,
  Button,
  FlyoutMenu,
  MenuItem,
  Checkbox,
} from "@dhis2/ui";
import { Essential } from './components/essential/Essential';
import { OverTimeCard } from './components/over_time/OverTimeChart';
import { ThresholdCard } from './components/threshold/ThresholdChart';
import { HeadTeacherReport } from './components/report/HeadTeacherReport';
import { SummaryCard } from './components/summary/SummaryCard';
import { GoalProgressCard } from './components/summary/GoalProgressCard';
import { DISTRICT } from '../api/constants'
import { useSchools } from '../api/schools'
import { useInspections, latestCompleted, inspectionsForSchool, previousCompleted } from '../api/inspections'
import { useReportReceipts } from '../api/dataStore/reportReceipts'
import { useGoals } from '../api/dataStore/goals'


// inspection is set when the inspector reviews a completed inspection with the head teacher.
// Then the page shows only that school.
export function Analytics({ inspection, onBack }) {
	const { schools, loading: schoolsLoading, error: schoolsError } = useSchools()
	const { inspections, loading: inspectionsLoading, error: inspectionsError } = useInspections()
	const { getReceipt, loading: receiptsLoading, error: receiptsError } = useReportReceipts()
	const { getGoals, loading: goalsLoading, error: goalsError } = useGoals()
	const [schoolId, setSchoolId] = useState(null)
	const [menuOpen, setMenuOpen] = useState(false)
	const [onlyInspected, setOnlyInspected] = useState(true)
	const [showReport, setShowReport] = useState(false)

	const error = schoolsError || inspectionsError || receiptsError || goalsError
	if (error) {
		return <p>Could not load data: {error.message}</p>
	}
	if (schoolsLoading || inspectionsLoading || receiptsLoading || goalsLoading) {
		return <p>Loading...</p>
	}

	// filter for schools with inspection
	const shownSchools = onlyInspected
	? schools.filter((s) => inspectionsForSchool(inspections, s.id).length > 0)
	: schools

	// The inspected school, or the picked one. Until a school is picked, show the first one.
	const school = inspection
		? schools.find((s) => s.id === inspection.schoolId)
		: shownSchools.find((s) => s.id === schoolId) ?? shownSchools[0]
	if (!school) {
		return <p>No schools found in {DISTRICT.name}.</p>
	}

	const lastInspection = latestCompleted(inspections, school.id)
	const previousInspection = lastInspection && previousCompleted(inspections, lastInspection)
	const completedCount = inspectionsForSchool(inspections, school.id)
		.filter((i) => i.status === 'COMPLETED')
		.length

	// The inspection prop was passed before the inspection was saved, so get the saved one
	const reportInspection = inspection && inspections.find((i) => i.id === inspection.id)
	// Once the head teacher has received the report, it can only be viewed
	const isReceived = reportInspection && getReceipt(reportInspection.id) !== null

	return (
		<>
		<div>
			<h1 className={classes.title}>Inspection Analytics: {school.name}</h1>
			{inspection ? (
				<div className={classes.selection}>
					<Button onClick={onBack}>Back to inspection overview</Button>
					{reportInspection && (
						<Button primary onClick={() => setShowReport(true)}>
							{isReceived ? 'View report' : 'Create report for head teacher'}
						</Button>
					)}
				</div>
			) : (
				<div className={classes.selection}>
					<DropdownButton
						open = { menuOpen }
						onClick={({ open }) => setMenuOpen(open) }
						component={
							<FlyoutMenu maxHeight="400px">
								{shownSchools.map((s) => (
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
					<Checkbox
						label="Only schools with inspections"
						checked={onlyInspected}
						onChange={({ checked }) => setOnlyInspected(checked)}
					/>
				</div>
			)}
		</div>

		<div className={classes.subtitle}>
			<span><b>District: </b>{ DISTRICT.name } </span>
			<span><b>Last inspection:</b> {lastInspection ? lastInspection.date : 'None'} </span>
			<span><b>Completed:</b> {completedCount}</span>
		</div>

		{/* The cards show the school's latest completed inspection */}
		{lastInspection ? (
			<>
				<div className={classes.summaryRow}>
					<SummaryCard inspection={lastInspection} goals={getGoals(lastInspection.id)}/>
					<GoalProgressCard
						inspection={lastInspection}
						previous={previousInspection}
						previousGoals={previousInspection ? getGoals(previousInspection.id) : null}
					/>
				</div>
				<Essential inspection={lastInspection}/>
				<OverTimeCard inspections={inspections} inspection={lastInspection}/>
				<ThresholdCard inspection={lastInspection}/>
			</>
		) : (
			<p>No completed inspection for this school yet.</p>
		)}

		{showReport && (
			<HeadTeacherReport
				inspection={reportInspection}
				schoolName={school.name}
				onClose={() => setShowReport(false)}
			/>
		)}

		</>
	);
}
