import React from "react";
import classes from "./App.module.css";
import { useState } from "react";

import { VisitPlanner } from "./visitplanner/VisitPlanner";
import { Analytics } from "./analytics/Analytics";
import { InspectionOverview } from "./inspection/InspectionOverview";

import { InspectionForm } from "./inspection/InspectionForm";

import { Navigation } from "./Navigation";

function MyApp() {
  const [activePage, setActivePage] = useState("InspectionOverview");
  const [selectedInspection, setSelectedInspection] = useState(null);

  function activePageHandler(page, inspection = null) {
    setActivePage(page);
    setSelectedInspection(page === "InspectionForm" ? inspection : null);
  }

  return (
    <div className={classes.container}>
      <div className={classes.sidebar}>
        <Navigation
          activePage={activePage}
          activePageHandler={activePageHandler}
        />
      </div>
      <div className={classes.content}>
        {activePage === "VisitPlanner" && <VisitPlanner />}
        {activePage === "Analytics" && <Analytics />}
        {activePage === "InspectionOverview" && (<InspectionOverview activePageHandler={activePageHandler} />)}
        {activePage === "InspectionForm" && (
          <InspectionForm
            inspection={selectedInspection}
            onCancel={() => activePageHandler("InspectionOverview")}
            onFinish={() => activePageHandler("InspectionOverview")}
          />
        )}
      </div>
    </div>
  );
}

export default MyApp;
