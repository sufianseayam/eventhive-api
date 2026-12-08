
import type { Request, Response, NextFunction } from "express";
import { eventService } from "./event.service.js";

const createEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const organizerId = req.user!.id;

        const result = await eventService.createEventIntoDB(
            req.body,
            organizerId
        );

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const getAllEvents = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const search = req.query.search as string | undefined;

        const result = await eventService.getAllEventsFromDB(search);

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const getEventById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const eventId = Number(req.params.id);
    if (!Number.isInteger(eventId) || eventId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid event ID",
        });
    }

    try {
        const event = await eventService.getEventByIdFromDB(eventId);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: event,
        });
    } catch (error) {
        next(error);
    }
};

const updateEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const eventId = Number(req.params.id);

        // Validate event ID
        if (!Number.isInteger(eventId) || eventId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }

        const result = await eventService.updateEventInDB(
            eventId,
            req.user!.id,
            req.body
        );

        const { statusCode, ...response } = result;
        return res.status(statusCode).json(response);

    } catch (error) {
        next(error);
    }
};
const deleteEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const eventId = Number(req.params.id);

        // Validate event ID
        if (!Number.isInteger(eventId) || eventId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }

        const result = await eventService.deleteEventFromDB(
            eventId,
            req.user!.id
        );

        const { statusCode, ...response } = result;
        return res.status(statusCode).json(response);

    } catch (error) {
        next(error);
    }
};


export const eventController = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
      deleteEvent,
};
