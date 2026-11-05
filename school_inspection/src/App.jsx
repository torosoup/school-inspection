import React from "react";
import classes from "./App.module.css";
import { useState } from "react";

import { VisitPlanner } from "./visitplanner/VisitPlanner";
import { Analytics } from "./analytics/Analytics";
import { Inspection } from "./inspection/Inspection";

import { Navigation } from "./Navigation";

function MyApp() {
  const [activePage, setActivePage] = useState("Inspection");

  function activePageHandler(page) {
    setActivePage(page);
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
        {activePage === "Inspection" && <Inspection />}
      </div>
    </div>
  );
}

export default MyApp;
