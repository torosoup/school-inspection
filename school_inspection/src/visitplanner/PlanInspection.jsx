// import React, { useState } from "react";
// import { useDataMutation } from "@dhis2/app-runtime";
// import { Button, Input, SingleSelect, SingleSelectOption } from "@dhis2/ui";
// import classes from "./VisitPlanner.module.css";
// import { INSPECTION_TYPES, planInspectionMutation } from "../api/api";

// // Etikett + felt i planleggingslinja
// function PlanField({ label, children }) {
//   return (
//     <div className={classes.planField}>
//       <span className={classes.planLabel}>{label}:</span>
//       <div className={classes.planControl}>{children}</div>
//     </div>
//   );
// }

// // Bunnlinja: planlegg en ny inspeksjon
// export function PlanInspection({
//   districts = [],
//   schools = [],
//   loading,
//   error,
//   selectedSchool,
//   onSelectSchool,
// }) {
//   const [location, setLocation] = useState("");
//   const [type, setType] = useState("");
//   const [date, setDate] = useState("");
//   const [time, setTime] = useState("");
//   const [mutate, { loading: submitting, error: submitError }] =
//     useDataMutation(planInspectionMutation);

//   const canPlan = location && selectedSchool && type && date && time;

//   async function onPlan() {
//     await mutate({
//       orgUnit: selectedSchool.id,
//       scheduledAt: `${date}T${time}:00`,
//       type,
//     });
//   }

//   return (
//     <section className={classes.planSection}>
//       <h3 className={classes.planTitle}>Plan inspection</h3>
//       <div className={classes.planBar}>
//         <PlanField label="Location">
//           <SingleSelect
//             dense
//             placeholder="A location"
//             selected={location}
//             onChange={({ selected }) => setLocation(selected)}
//           >
//             {districts.map((district) => (
//               <SingleSelectOption
//                 key={district.id}
//                 label={district.displayName}
//                 value={district.id}
//               />
//             ))}
//           </SingleSelect>
//         </PlanField>

//         <PlanField label="School">
//           <SingleSelect
//             dense
//             placeholder="Select school"
//             selected={selectedSchool?.id ?? ""}
//             onChange={({ selected }) =>
//               onSelectSchool(schools.find((s) => s.id === selected) ?? null)
//             }
//           >
//             {schools.map((school) => (
//               <SingleSelectOption
//                 key={school.id}
//                 label={school.name}
//                 value={school.id}
//               />
//             ))}
//           </SingleSelect>
//         </PlanField>

//         <PlanField label="Type">
//           <SingleSelect
//             dense
//             placeholder="Select type"
//             selected={type}
//             onChange={({ selected }) => setType(selected)}
//           >
//             {INSPECTION_TYPES.map((t) => (
//               <SingleSelectOption key={t} label={t} value={t} />
//             ))}
//           </SingleSelect>
//         </PlanField>

//         <PlanField label="Date">
//           <Input
//             dense
//             type="date"
//             value={date}
//             onChange={({ value }) => setDate(value)}
//           />
//         </PlanField>

//         <PlanField label="Time">
//           <Input
//             dense
//             type="time"
//             value={time}
//             onChange={({ value }) => setTime(value)}
//           />
//         </PlanField>

//         <Button primary disabled={!canPlan} onClick={onPlan}>
//           {submitting ? "Planning..." : "Plan"}
//         </Button>
//       </div>
//       {(error || submitError) && (
//         <p className={classes.empty}>
//           Could not plan inspection: {(error || submitError).message}
//         </p>
//       )}
//     </section>
//   );
// }
