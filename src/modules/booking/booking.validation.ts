import type { Request, Response, NextFunction } from "express";

export const validateBooking = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (
        typeof req.body !== "object" ||
        req.body === null ||
        Array.isArray(req.body)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid request body",
        });
    }

    const { event_id, tickets_booked } = req.body;

    if (
        !event_id ||
        !Number.isInteger(event_id) ||
        event_id <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "event_id must be a positive integer",
        });
    }

    if (
        !Number.isInteger(tickets_booked) ||
        tickets_booked <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "tickets_booked must be a positive integer",
        });
    }

    next();
};