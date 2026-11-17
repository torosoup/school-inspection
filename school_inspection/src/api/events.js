import { useDataMutation } from "@dhis2/app-runtime";
import { INSPECTION_STATUS, PROGRAM_ID, PROGRAM_STAGE_ID } from "./constants";
import { toDataValues } from "./inspections";

// The tracker endpoint creates, updates and deletes events, and importStrategy says which.
// It always takes a POST ("create"), even for updates and deletes.
// async: false makes DHIS2 answer when the job is done, so we know right away if it worked.

const saveEventMutation = {
  resource: "tracker",
  type: "create",
  params: { async: false, importStrategy: "UPDATE" },
  data: ({ event }) => ({ events: [event] }),
};

const updateEventsMutation = {
  resource: "tracker",
  type: "create",
  params: { async: false, importStrategy: "UPDATE" },
  data: ({ events }) => ({ events }),
};

const deleteEventsMutation = {
  resource: "tracker",
  type: "create",
  params: { async: false, importStrategy: "DELETE" },
  data: ({ ids }) => ({ events: ids.map((id) => ({ event: id })) }),
};

// Saves an inspection's values and status on its DHIS2 event.
// If the save fails, the promise never finishes and saveError is set instead.
export function useSaveInspection() {
  const [mutate, { loading: saving, error: saveError }] =
    useDataMutation(saveEventMutation);

  // status is "ACTIVE" (a draft) or "COMPLETED"
  function saveInspection(inspection, values, status) {
    // The inspection's date (occurredAt) is today when a planned visit is first saved,
    // and again when it's finished, so a completed inspection has the day it was really done.
    // DHIS2 sends a planned visit's occurredAt as its planned date, so check the status, not occurredAt.
    const notStarted =
      inspection.status === INSPECTION_STATUS.SCHEDULE ||
      inspection.status === INSPECTION_STATUS.OVERDUE;
    const isFinishing = status === INSPECTION_STATUS.COMPLETED;

    const event = {
      event: inspection.id,
      program: PROGRAM_ID,
      programStage: PROGRAM_STAGE_ID,
      orgUnit: inspection.schoolId,
      status,
      occurredAt: notStarted || isFinishing ? new Date().toISOString() : inspection.occurredAt,
      scheduledAt: inspection.scheduledAt,
      dataValues: toDataValues(values),
    };
    return mutate({ event });
  }

  return { saveInspection, saving, saveError };
}

// Removes all answers from started inspections. They stay started (ACTIVE):
// DHIS2 never lets a started event become a planned visit again (error E1316).
// If it fails, the promise never finishes and clearError is set instead.
export function useClearAnswers() {
  const [mutate, { loading: clearing, error: clearError }] =
    useDataMutation(updateEventsMutation);

  function clearAnswers(inspections) {
    const events = inspections.map((inspection) => ({
      event: inspection.id,
      program: PROGRAM_ID,
      programStage: PROGRAM_STAGE_ID,
      orgUnit: inspection.schoolId,
      status: INSPECTION_STATUS.ACTIVE,
      occurredAt: inspection.occurredAt,
      scheduledAt: inspection.scheduledAt,
      // Every answer is sent as null, which removes it
      dataValues: toDataValues({}),
    }));
    return mutate({ events });
  }

  return { clearAnswers, clearing, clearError };
}

// Deletes the events with the given ids.
// If the delete fails, the promise never finishes and deleteError is set instead.
export function useDeleteInspections() {
  const [mutate, { loading: deleting, error: deleteError }] =
    useDataMutation(deleteEventsMutation);

  function deleteInspections(ids) {
    return mutate({ ids });
  }

  return { deleteInspections, deleting, deleteError };
}
