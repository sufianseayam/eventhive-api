import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service";

const createBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await bookingService.createBookingInDB(
            req.user!.id,
            req.body
        );

        return res.status(result.statusCode).json(result);

    } catch (error) {
        next(error);
    }
};

export const bookingController = {
    createBooking,
};