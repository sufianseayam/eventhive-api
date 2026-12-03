import { Router } from "express";




import { validateBooking } from "./booking.validation";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";
import authorize from "../../middleware/authorize.middleware";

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