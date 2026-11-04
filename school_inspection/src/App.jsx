import React from "react";
import classes from "./App.module.css";
import { useState } from "react";

import { VisitPlanner } from "./visitplanner/VisitPlanner";
import { Analytics } from "./analytics/Analytics";
import { Inspection } from "./inspection/Inspection";

import { InspectionForm } from "./inspection/InspectionForm";

import { Navigation } from "./Navigation";

function MyApp() {
  const [activePage, setActivePage] = useState("VisitPlanner");

  function activePageHandler(page) {
    setActivePage(page);
  }

  return (
    <div className={classes.container}>
      <div className={classes.left}>
        <Navigation
          activePage={activePage}
          activePageHandler={activePageHandler}
        />
      </div>
      <div className={classes.right}>
        {activePage === "VisitPlanner" && <VisitPlanner />}
        {activePage === "Analytics" && <Analytics />}
        {activePage === "Inspection" && (<Inspection activePageHandler={activePageHandler} />)}
        {activePage === "InspectionForm" && (
        <InspectionForm
            onCancel={() => activePageHandler("Inspection")}
            onReview={() => activePageHandler("Inspection")} // placeholder until the Review step exists
        />
        )}
      </div>
    </div>
  );
}

export default MyApp;
