import { useDataEngine, useDataMutation } from "@dhis2/app-runtime";
import { INSPECTION_STATUS, PROGRAM_ID, PROGRAM_STAGE_ID } from "../constants";
import { toDataValues } from "./inspections";

// The tracker endpoint creates, updates and deletes events, and importStrategy says which.
// It always takes a POST ("create"), even for updates and deletes.
// async: false makes DHIS2 answer when the job is done, so we know right away if it worked.

const createEventMutation = {
  resource: "tracker",
  type: "create",
  params: { async: false, importStrategy: "CREATE" },
  data: ({ event }) => ({ events: [event] }),
};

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

// DHIS2 IDs are 11 characters, and the first must be a letter
const ID_LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ID_CHARACTERS = ID_LETTERS + "0123456789";

// Helper for generateNewId: makes a random ID
function randomId() {
  const random = crypto.getRandomValues(new Uint32Array(11));
  return Array.from(random, (number, index) => {
    const characters = index === 0 ? ID_LETTERS : ID_CHARACTERS;
    return characters[number % characters.length];
  }).join("");
}

// Helper for generateNewId: checks if an event already has the ID
async function eventExists(engine, id) {
  try {
    await engine.query({
      event: { resource: "tracker/events", id, params: { fields: "event" } },
    });
    return true;
  } catch (error) {
    if (error?.details?.httpStatusCode === 404) return false;
    throw error;
  }
}

// Helper for useGenerateEventId: returns a random ID that no event in DHIS2 has
async function generateNewId(engine) {
  let id = randomId();
  while (await eventExists(engine, id)) {
    id = randomId();
  }
  return id;
}

// Returns a function that gives a new event ID, so the ID is known before saving
export function useGenerateEventId() {
  const engine = useDataEngine();
  return () => generateNewId(engine);
}

// Creates a planned inspection with the given ID.
// If the create fails, onError is called, the promise never finishes and createError is set instead.
export function useCreateInspection({ onError } = {}) {
  const [mutate, { loading: creating, error: createError }] =
    useDataMutation(createEventMutation, { onError });

  function createInspection({ id, schoolId, date, time }) {
    const plannedAt = `${date}T${time}:00.000`;

    return mutate({
      event: {
        event: id,
        program: PROGRAM_ID,
        programStage: PROGRAM_STAGE_ID,
        orgUnit: schoolId,
        status: INSPECTION_STATUS.SCHEDULE,
        occurredAt: plannedAt,
        scheduledAt: plannedAt,
      },
    });
  }

  return { createInspection, creating, createError };
}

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
