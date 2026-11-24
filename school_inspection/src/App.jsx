import React, { useEffect, useState } from "react";
import classes from "./App.module.css";
import Snowflake from "react-snowfall";

import { VisitPlanner } from "./pages/visitPlanner/VisitPlanner";
import { Analytics } from "./pages/analytics/Analytics";
import { InspectionOverview } from "./pages/inspectionOverview/InspectionOverview";

import { InspectionForm } from "./pages/inspectionForm/InspectionForm";

import { Navigation } from "./Navigation";
import { DataProvider } from "./api/DataProvider";
import { ConfirmationModal } from "./components/ConfirmationModal";

function MyApp() {
  const [activePage, setActivePage] = useState("InspectionOverview");
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [formHasUnsavedChanges, setFormHasUnsavedChanges] = useState(false);
  // The page the menu wants to open while the form has unsaved changes
  const [pendingPage, setPendingPage] = useState(null);
  const [christmasMode, setChristmasMode] = useState(() => {
    try {
      return window.localStorage.getItem("christmas-mode") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("christmas-mode", String(christmasMode));
    } catch {
      // Theme remains usable even if storage is unavailable.
    }
  }, [christmasMode]);

  function activePageHandler(page, inspection = null) {
    setActivePage(page);
    setSelectedInspection(inspection);
  }

  function navigate(page) {
    if (activePage === "InspectionForm" && formHasUnsavedChanges) {
      setPendingPage(page);
    } else {
      activePageHandler(page);
    }
  }

  function leaveForm() {
    activePageHandler(pendingPage);
    setPendingPage(null);
  }

  return (
    <div
      className={christmasMode ? `${classes.container} ${classes.christmas}` : classes.container}
    >
      {christmasMode && (
        <Snowflake
          color="#ffffff"
          snowflakeCount={50}
          style={{ position: "fixed", zIndex: 1 }} // snow was hidden behind components
        />
      )}
      <div className={classes.sidebar}>
        <Navigation
          activePage={activePage}
          activePageHandler={navigate}
          christmasMode={christmasMode}
          onChristmasModeChange={setChristmasMode}
        />
      </div>
      <div className={classes.content}>
        {activePage === "VisitPlanner" && <VisitPlanner />}
        {activePage === "Analytics" && <Analytics />}
        {/* After finishing an inspection, the overview opens with its report */}
        {activePage === "InspectionOverview" && (
          <InspectionOverview
            activePageHandler={activePageHandler}
            openReportFor={selectedInspection?.id}
          />
        )}
        {activePage === "InspectionForm" && (
          <InspectionForm
            inspection={selectedInspection}
            onCancel={() => activePageHandler("InspectionOverview")}
            onFinish={() => activePageHandler("InspectionOverview")}
            onOpenReport={() => activePageHandler("InspectionOverview", selectedInspection)}
            onUnsavedChange={setFormHasUnsavedChanges}
          />
        )}
      </div>

      {pendingPage && (
        <ConfirmationModal
          title="Discard changes?"
          message="Your changes to this inspection will be lost."
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          onConfirm={leaveForm}
          onCancel={() => setPendingPage(null)}
        />
      )}
    </div>
  );
}

// DataProvider loads the data once, so every page shows the same, newest data
function App() {
  return (
    <DataProvider>
      <MyApp />
    </DataProvider>
  );
}

export default App;
