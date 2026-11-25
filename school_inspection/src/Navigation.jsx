import React, { useEffect, useRef, useState } from "react";
import { Menu, MenuItem, Button } from "@dhis2/ui";
import { ScheduleInspectionModal } from "./components/scheduleInspection/ScheduleInspectionModal";
import classes from "./App.module.css";

export function Navigation(props) {
  const [showModal, setShowModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const barRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    function handlePointerDown(event) {
      if (!barRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen]);

  function openPage(page) {
    setMenuOpen(false);
    props.activePageHandler(page);
  }

  function openSchedule() {
    setMenuOpen(false);
    setShowModal(true);
  }

  return (
    <>
      {/* RESPONSIVE: below 900px the side menu folds into a Menu button (see App.module.css) */}
      <div ref={barRef} className={classes.menuBar}>
        <button
          ref={menuButtonRef}
          type="button"
          className={classes.menuButton}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
          Menu
        </button>

        {/* Always shown on wide screens. On narrow screens only while the menu is open */}
        <div
          id="main-menu"
          className={menuOpen ? `${classes.menuPanel} ${classes.menuPanelOpen}` : classes.menuPanel}
        >
          <div className={classes.navigation}>
            <Menu>
              <MenuItem
                label="Inspection"
                active={
                  props.activePage === "InspectionOverview" || props.activePage === "InspectionForm"
                }
                onClick={() => openPage("InspectionOverview")}
              />

              <MenuItem
                label="Visit Planner"
                active={props.activePage === "VisitPlanner"}
                onClick={() => openPage("VisitPlanner")}
              />

              <MenuItem
                label="Analytics"
                active={props.activePage === "Analytics"}
                onClick={() => openPage("Analytics")}
              />
            </Menu>
          </div>

          <div style={{ padding: "12px" }}>
            <Button primary onClick={openSchedule}>
              + Schedule Inspection
            </Button>
          </div>

          <label className={classes.christmasToggle}>
            <input
              className={classes.christmasToggleInput}
              type="checkbox"
              checked={props.christmasMode}
              onChange={(event) => props.onChristmasModeChange(event.target.checked)}
            />
            <span className={classes.christmasToggleLabel}>
              <span aria-hidden="true">❄</span>
              <span>Christmas mode</span>
            </span>
            <span className={classes.toggleTrack} aria-hidden="true" />
          </label>
        </div>
      </div>

      <ScheduleInspectionModal open={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
