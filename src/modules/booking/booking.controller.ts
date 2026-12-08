import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service.js";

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

        const { statusCode, ...response } = result;
        return res.status(statusCode).json(response);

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

const cancelBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const bookingId = Number(req.params.id);

        // Validate booking ID
        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID",
            });
        }

        const result = await bookingService.cancelBookingFromDB(
            bookingId,
            req.user!.id
        );

        const { statusCode, ...response } = result;
        return res.status(statusCode).json(response);

    } catch (error) {
        next(error);
    }
};

export const bookingController = {
    createBooking,
    getUserBookings,
    cancelBooking

};