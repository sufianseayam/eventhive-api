

import { pool } from "../../server";
import { ICreateEvent } from "./event.interface";
import { IUpdateEvent } from "./event.interface";

const createEventIntoDB = async (
    payload: ICreateEvent,
    organizerId: number
) => {

    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payload;

    const result = await pool.query(
        `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizerId
        ]
    );

    return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
    let query = `
        SELECT *
        FROM events
    `;

    const values: string[] = [];

    if (search) {
        query += `
            WHERE title ILIKE $1
            OR description ILIKE $1
        `;

        values.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);

    return result.rows;
};

const getEventByIdFromDB = async (eventId: number) => {
    const result = await pool.query(
        `SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
         FROM events AS e
         INNER JOIN users AS u ON u.id = e.organizer_id
         WHERE e.id = $1`,
        [eventId],
    );

    return result.rows[0];
};

const updateEventInDB = async (
    eventId: number,
    organizerId: number,
    payload: IUpdateEvent
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Find the event and lock its row
        const eventResult = await client.query(
            `SELECT id, organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [eventId]
        );

        if (eventResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return {
                statusCode: 404,
                success: false,
                message: "Event not found",
            };
        }

        // 2. Check event ownership
        const event = eventResult.rows[0];

        if (Number(event.organizer_id) !== organizerId) {
            await client.query("ROLLBACK");

            return {
                statusCode: 403,
                success: false,
                message: "You are not the owner of this event",
            };
        }

        // 3. Whitelist allowed database columns
        const allowedColumns: Record<keyof IUpdateEvent, string> = {
            title: "title",
            description: "description",
            category: "category",
            date: "date",
            location: "location",
            total_seats: "total_seats",
            price: "price",
        };

        const values: (string | number)[] = [];
        const setParts: string[] = [];

        // 4. Build dynamic SET query
        for (const key of Object.keys(payload) as (keyof IUpdateEvent)[]) {
            const column = allowedColumns[key];
            const value = payload[key];

            if (value === undefined) continue;

            values.push(value);
            setParts.push(`${column} = $${values.length}`);
        }

        // 5. If total_seats is updated, calculate available seats
        if (payload.total_seats !== undefined) {
            const bookingResult = await client.query(
                `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold_tickets
                 FROM bookings
                 WHERE event_id = $1
                 AND status = 'confirmed'`,
                [eventId]
            );

            const soldTickets = Number(
                bookingResult.rows[0].sold_tickets
            );

            const newAvailableSeats =
                payload.total_seats - soldTickets;

            if (newAvailableSeats < 0) {
                await client.query("ROLLBACK");

                return {
                    statusCode: 400,
                    success: false,
                    message:
                        "Total seats cannot be less than tickets already sold",
                };
            }

            values.push(newAvailableSeats);

            setParts.push(
                `available_seats = $${values.length}`
            );
        }

        // 6. Update timestamp
        setParts.push("updated_at = NOW()");

        // 7. Add event ID and organizer ID
        values.push(eventId);
        const eventIdPosition = values.length;

        values.push(organizerId);
        const organizerIdPosition = values.length;

        // 8. Execute dynamic UPDATE query
        const updateQuery = `
            UPDATE events
            SET ${setParts.join(", ")}
            WHERE id = $${eventIdPosition}
            AND organizer_id = $${organizerIdPosition}
            RETURNING *
        `;

        const result = await client.query(updateQuery, values);

        await client.query("COMMIT");

        return {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
            data: result.rows[0],
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};
const deleteEventFromDB = async (
    eventId: number,
    organizerId: number
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Check whether event exists and lock the row
        const eventResult = await client.query(
            `SELECT id, organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [eventId]
        );

        if (eventResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return {
                statusCode: 404,
                success: false,
                message: "Event not found",
            };
        }

        // 2. Check event ownership
        const event = eventResult.rows[0];

        if (Number(event.organizer_id) !== organizerId) {
            await client.query("ROLLBACK");

            return {
                statusCode: 403,
                success: false,
                message: "You are not the owner of this event",
            };
        }

        // 3. Check for confirmed bookings
        const bookingResult = await client.query(
            `SELECT id
             FROM bookings
             WHERE event_id = $1
             AND status = 'confirmed'
             LIMIT 1`,
            [eventId]
        );

        if (bookingResult.rows.length > 0) {
            await client.query("ROLLBACK");

            return {
                statusCode: 400,
                success: false,
                message: "Cannot delete event because it has confirmed bookings",
            };
        }

        // 4. Delete event
        // Cancelled bookings will be deleted through ON DELETE CASCADE
        await client.query(
            `DELETE FROM events
             WHERE id = $1
             AND organizer_id = $2`,
            [eventId, organizerId]
        );

        await client.query("COMMIT");

        return {
            statusCode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null,
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getEventByIdFromDB,
    updateEventInDB,
    deleteEventFromDB,

};
