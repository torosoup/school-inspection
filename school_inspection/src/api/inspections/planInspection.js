import { useRef, useState } from "react";
import { useCreateInspection, useGenerateEventId } from "./changeInspections";
import { useInspections } from "./inspections";
import { useInspectionTypes } from "./types/inspectionTypes";

// Plans an inspection: saves its type first, then creates it in DHIS2.
// This way an inspection never exists without its type.
// If the create fails, the type is removed again.
// When it's done, the inspections are loaded again, so every page shows the new one.
// If anything fails, the promise never finishes and error is set instead.
export function usePlanInspection() {
  const generateEventId = useGenerateEventId();
  const { setType, removeType, saveError: typeError } = useInspectionTypes();
  const { refetch: refetchInspections } = useInspections();

  // A ref, so onError gets the ID even though it was made in an earlier render
  const plannedId = useRef(null);
  const { createInspection, createError } = useCreateInspection({
    onError: () => removeType(plannedId.current),
  });
  const [idError, setIdError] = useState(null);

  async function planInspection({ schoolId, date, time, type }) {
    setIdError(null);

    let id;
    try {
      id = await generateEventId();
    } catch (error) {
      setIdError(error);
      return new Promise(() => {});
    }

    plannedId.current = id;
    await setType(id, type);
    await createInspection({ id, schoolId, date, time });
    await refetchInspections();
    return id;
  }

  return { planInspection, error: idError || typeError || createError };
}
