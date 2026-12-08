import { Router } from "express";




import { validateBooking } from "./booking.validation.js";
import { bookingController } from "./booking.controller.js";
import auth from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";

const router = Router();

router.post(
    "/",
    auth,
    authorize("attendee", "organizer"),
    validateBooking,
    bookingController.createBooking
);

router.get(
    "/",
    auth,
    bookingController.getUserBookings
);

router.patch(
    "/:id/cancel",
    auth,
    bookingController.cancelBooking
);

export const bookingRouter=router;