import React, { useEffect, useMemo, useRef, useState } from "react";
import classes from "../VisitPlanner.module.css";
import schoolPin from "./school-pin.svg";
import selectedSchoolPin from "./selected-school-pin.svg";

const BANJUL_CENTER = [-16.579, 13.455];
const BANJUL_ZOOM = 11;
const DEFAULT_SCHOOL_COORDINATES = [-16.58, 13.45];
const SCHOOL_ICON_ID = "visit-planner-school-pin";
const SELECTED_SCHOOL_ICON_ID = "visit-planner-selected-school-pin";
const MAP_LAYER_ID = "visit-planner-schools";
const SELECTED_LAYER_ID = "visit-planner-selected-school";

function coordinatesFromValues(values) {
  const coordinates = [Number(values[0]), Number(values[1])];
  return isValidCoordinate(coordinates) && (coordinates[0] !== 0 || coordinates[1] !== 0)
    ? coordinates
    : DEFAULT_SCHOOL_COORDINATES;
}

function coordinatesFor(school) {
  const raw = school.coordinates ?? school.geometry?.coordinates;

  if (Array.isArray(raw) && raw.length >= 2) {
    return coordinatesFromValues(raw);
  }

  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 2) {
        return coordinatesFromValues(parsed);
      }
    } catch {
      const values = raw.split(",").map(Number);
      if (values.length >= 2) {
        return coordinatesFromValues(values);
      }
    }
  }

  return DEFAULT_SCHOOL_COORDINATES;
}

function isValidCoordinate(coordinates) {
  return (
    coordinates &&
    coordinates.length >= 2 &&
    Number.isFinite(coordinates[0]) &&
    Number.isFinite(coordinates[1])
  );
}

function getCoordinateBounds(schools) {
  const coordinates = schools.map((school) => school.coordinates).filter(isValidCoordinate);

  if (!coordinates.length) {
    return null;
  }

  const longitudes = coordinates.map(([longitude]) => longitude);
  const latitudes = coordinates.map(([, latitude]) => latitude);
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];
}

function loadPin(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load school pin image"));
    image.src = url;
  });
}

export function SchoolMap({ schools = [], selectedSchool, onToggleSchool }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const schoolByIdRef = useRef(new globalThis.Map());
  const onToggleSchoolRef = useRef(onToggleSchool);
  const selectedSchoolRef = useRef(selectedSchool);
  const readyRef = useRef(false);
  const [mapReady, setMapReady] = useState(false);

  const mappedSchools = useMemo(
    () =>
      schools.map((school) => ({
        ...school,
        coordinates: coordinatesFor(school),
      })),
    [schools],
  );
  const schoolById = useMemo(
    () => new globalThis.Map(schools.map((school) => [school.id, school])),
    [schools],
  );

  useEffect(() => {
    schoolByIdRef.current = schoolById;
    onToggleSchoolRef.current = onToggleSchool;
    selectedSchoolRef.current = selectedSchool;
  }, [onToggleSchool, schoolById, selectedSchool]);

  useEffect(() => {
    if (typeof TextDecoder === "undefined") {
      return undefined;
    }

    let map;
    let onClick;
    let onMouseMove;
    let cancelled = false;
    import("@dhis2/maps-gl")
      .then(({ default: DHISMap }) => {
        if (cancelled) {
          return;
        }

        map = new DHISMap(containerRef.current, {
          attributionControl: true,
          scrollZoom: false,
        });
        mapRef.current = map;

        const onReady = () => {
          readyRef.current = true;
          setMapReady(true);
          map.addControl({ type: "zoom" });
          map.addLayer(
            map.createLayer({
              type: "tileLayer",
              url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
              attribution: "© OpenStreetMap contributors",
            }),
          );
        };
        const selectSchool = (feature) => {
          const id = feature?.properties?.id;
          const school = id ? schoolByIdRef.current.get(id) : null;
          if (school && selectedSchoolRef.current?.id !== school.id) {
            onToggleSchoolRef.current(school);
          }
        };
        onClick = ({ point }) => {
          const feature = map.getMapGL().queryRenderedFeatures(point, {
            layers: [MAP_LAYER_ID, SELECTED_LAYER_ID],
          })[0];
          selectSchool(feature);
        };
        // Pointer over the pins that can be clicked. The selected pin does nothing on click.
        onMouseMove = ({ point }) => {
          const mapgl = map.getMapGL();
          const overPin =
            mapgl.getLayer(MAP_LAYER_ID) &&
            mapgl.queryRenderedFeatures(point, { layers: [MAP_LAYER_ID] }).length > 0;
          mapgl.getCanvas().style.cursor = overPin ? "pointer" : "";
        };

        map.on("ready", onReady);
        map.getMapGL().on("click", onClick);
        map.getMapGL().on("mousemove", onMouseMove);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Could not load DHIS2 map", error);
        }
      });

    return () => {
      cancelled = true;
      if (map) {
        map.getMapGL().off("click", onClick);
        map.getMapGL().off("mousemove", onMouseMove);
        map.remove();
      }
      mapRef.current = null;
      readyRef.current = false;
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    if (!mapReady || !readyRef.current || !mapRef.current) {
      return;
    }

    const update = async () => {
      const map = mapRef.current;
      const mapgl = map.getMapGL();
      const features = mappedSchools.map((school) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: school.coordinates },
        properties: {
          id: school.id,
          selected: school.id === selectedSchool?.id,
        },
      }));
      const source = mapgl.getSource(MAP_LAYER_ID);
      const shouldFitBounds = !source;

      if (source) {
        source.setData({
          type: "FeatureCollection",
          features,
        });
      } else {
        const [defaultImage, selectedImage] = await Promise.all([
          loadPin(schoolPin),
          loadPin(selectedSchoolPin),
        ]);
        if (!mapgl.hasImage(SCHOOL_ICON_ID)) {
          mapgl.addImage(SCHOOL_ICON_ID, defaultImage);
        }
        if (!mapgl.hasImage(SELECTED_SCHOOL_ICON_ID)) {
          mapgl.addImage(SELECTED_SCHOOL_ICON_ID, selectedImage);
        }
        mapgl.addSource(MAP_LAYER_ID, {
          type: "geojson",
          data: { type: "FeatureCollection", features },
        });
        mapgl.addLayer({
          id: MAP_LAYER_ID,
          type: "symbol",
          source: MAP_LAYER_ID,
          filter: ["==", ["get", "selected"], false],
          layout: {
            "icon-image": SCHOOL_ICON_ID,
            "icon-size": 0.8,
            "icon-anchor": "bottom",
            "icon-allow-overlap": true,
          },
        });
        mapgl.addLayer({
          id: SELECTED_LAYER_ID,
          type: "symbol",
          source: MAP_LAYER_ID,
          filter: ["==", ["get", "selected"], true],
          layout: {
            "icon-image": SELECTED_SCHOOL_ICON_ID,
            "icon-size": 0.8,
            "icon-anchor": "bottom",
            "icon-allow-overlap": true,
          },
        });
      }
      if (shouldFitBounds) {
        const bounds = getCoordinateBounds(mappedSchools);
        if (bounds) {
          map.fitBounds(bounds, { padding: 32, duration: 0, maxZoom: 14 });
        } else {
          map.setView(BANJUL_CENTER, BANJUL_ZOOM);
        }
      }
    };

    update().catch((error) => {
      console.error("Could not render school markers on map", error);
      map.setView(BANJUL_CENTER, BANJUL_ZOOM);
    });
  }, [mapReady, mappedSchools, selectedSchool]);

  return (
    <div className={classes.mapContainer}>
      <div ref={containerRef} className={classes.mapCanvas} />
      {!mappedSchools.length && (
        <div className={classes.mapNotice}>No schools match the filters.</div>
      )}
    </div>
  );
}
