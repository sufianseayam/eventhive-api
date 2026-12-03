import { Router } from "express";




import { validateBooking } from "./booking.validation";
import { bookingController } from "./booking.controller";
import auth from "../../middlewares/auth.middlewere";
import authorize from "../../middlewares/authorize.middlewere";

const router = Router();

router.post(
    "/",
    auth,
    authorize("attendee", "organizer"),
    validateBooking,
    bookingController.createBooking
);

export const bookingRouter=router;