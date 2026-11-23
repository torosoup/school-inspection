import React, { useEffect, useState } from "react";
import classes from "./App.module.css";
import "./christmas.css";
import Snowflake from "react-snowfall";

import { VisitPlanner } from "./visitplanner/VisitPlanner";
import { Analytics } from "./analytics/Analytics";
import { InspectionOverview } from "./inspection/InspectionOverview";

import { InspectionForm } from "./inspection/InspectionForm";

import { Navigation } from "./Navigation";

function MyApp() {
  const [activePage, setActivePage] = useState("InspectionOverview");
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [christmasMode, setChristmasMode] = useState(() => {
    try {
      return window.localStorage.getItem("christmas-mode") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.remove("christmas-mode");
    try {
      window.localStorage.setItem("christmas-mode", String(christmasMode));
    } catch {
      // Theme remains usable even if storage is unavailable.
    }
  }, [christmasMode]);

  function activePageHandler(page, inspection = null) {
    setActivePage(page);
    setSelectedInspection(page === "InspectionForm" ? inspection : null);
  }

  return (
    <div className={`${classes.container}${christmasMode ? " christmas-mode" : ""}`}>
      {christmasMode && <Snowflake 
      color="#ffffff"
      snowflakeCount={50}
      />}
      <div className={classes.sidebar}>
        <Navigation
          activePage={activePage}
          activePageHandler={activePageHandler}
          christmasMode={christmasMode}
          onChristmasModeChange={setChristmasMode}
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
