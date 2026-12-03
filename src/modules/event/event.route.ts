
import { Router } from "express";


import { eventController } from "./event.controller";
import auth from "../../middlewares/auth.middlewere";
import authorize from "../../middlewares/authorize.middlewere";
import { validateUpdateEvent } from "./event.validation";

const router = Router();

router.post(
    "/",
    auth,
    authorize("organizer"),
    eventController.createEvent
);

router.get("/", eventController.getAllEvents);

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
