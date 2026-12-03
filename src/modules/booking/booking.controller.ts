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

const getUserBookings = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await bookingService.getUserBookingsFromDB(
            req.user!.id
        );

        return res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};

export const bookingController = {
    createBooking,
    getUserBookings

};