
import { Router } from "express";


import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import authorize from "../../middleware/authorize.middleware";
import { validateCreateEvent, validateUpdateEvent } from "./event.validation";

const router = Router();

router.post(
    "/",
    auth,
    authorize("organizer"),
    validateCreateEvent,
    eventController.createEvent
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

router.patch(
    "/:id",
    auth,
    authorize("organizer"),
    validateUpdateEvent,
    eventController.updateEvent
);

router.delete(
    "/:id",
    auth,
    authorize("organizer"),
    eventController.deleteEvent
);

export const eventRouter=router;
