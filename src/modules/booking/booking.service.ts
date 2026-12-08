
import { pool } from "../../config/db.js";
import { ICreateBooking } from "./booking.interface.js";

const createBookingInDB = async (
    attendeeId: number,
    payload: ICreateBooking
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Find and lock the event
        const eventResult = await client.query(
            `SELECT
                id,
                organizer_id,
                date,
                price,
                available_seats
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [payload.event_id]
        );

        // 2. Check whether event exists
        if (eventResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return {
                statusCode: 404,
                success: false,
                message: "Event not found",
            };
        }

        const event = eventResult.rows[0];

        // 3. Organizer cannot book their own event
        if (Number(event.organizer_id) === attendeeId) {
            await client.query("ROLLBACK");

            return {
                statusCode: 403,
                success: false,
                message: "Organizers cannot book their own events",
            };
        }

        // 4. Check whether event has already passed
        const dateResult = await client.query(
            `SELECT date <= NOW() AS has_passed
             FROM events
             WHERE id = $1`,
            [payload.event_id]
        );

        if (dateResult.rows[0].has_passed) {
            await client.query("ROLLBACK");

            return {
                statusCode: 400,
                success: false,
                message: "This event has already passed",
            };
        }

        // 5. Check available seats
        if (
            Number(event.available_seats) <
            payload.tickets_booked
        ) {
            await client.query("ROLLBACK");

            return {
                statusCode: 400,
                success: false,
                message: "Insufficient seats available",
            };
        }

        // 6. Decrease available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [payload.tickets_booked, payload.event_id]
        );

        // 7. Create booking
        // Calculate total_price inside PostgreSQL to avoid
        // JavaScript floating-point calculation errors.
        const bookingResult = await client.query(
            `INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            SELECT
                id,
                $2,
                $3,
                price * $3,
                'confirmed'
            FROM events
            WHERE id = $1
            RETURNING *`,
            [
                payload.event_id,
                attendeeId,
                payload.tickets_booked,
            ]
        );

        // 8. Commit transaction
        await client.query("COMMIT");

        return {
            statusCode: 201,
            success: true,
            message: "Tickets booked successfully",
            data: bookingResult.rows[0],
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};


const getUserBookingsFromDB = async (userId: number) => {
    const result = await pool.query(
        `SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings AS b
        INNER JOIN events AS e
            ON b.event_id = e.id
        WHERE b.attendee_id = $1
        ORDER BY b.created_at DESC`,
        [userId]
    );

    return result.rows;
};

const cancelBookingFromDB = async (
    bookingId: number,
    userId: number
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Get event ID without locking the booking
        const initialBooking = await client.query(
            `SELECT event_id
             FROM bookings
             WHERE id = $1`,
            [bookingId]
        );

        if (initialBooking.rows.length === 0) {
            await client.query("ROLLBACK");

            return {
                statusCode: 404,
                success: false,
                message: "Booking not found",
            };
        }

        const eventId = initialBooking.rows[0].event_id;

        // 2. Lock event first
        const eventResult = await client.query(
            `SELECT id, date <= NOW() AS has_passed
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

        // 3. Lock and re-fetch booking
        const bookingResult = await client.query(
            `SELECT *
             FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [bookingId]
        );

        if (bookingResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return {
                statusCode: 404,
                success: false,
                message: "Booking not found",
            };
        }

        const booking = bookingResult.rows[0];

        // 4. Check ownership
        if (Number(booking.attendee_id) !== userId) {
            await client.query("ROLLBACK");

            return {
                statusCode: 403,
                success: false,
                message: "You are not allowed to cancel this booking",
            };
        }

        // 5. Check booking status
        if (booking.status === "cancelled") {
            await client.query("ROLLBACK");

            return {
                statusCode: 409,
                success: false,
                message: "Booking has already been cancelled",
            };
        }

        // 6. Check event date
        if (eventResult.rows[0].has_passed) {
            await client.query("ROLLBACK");

            return {
                statusCode: 400,
                success: false,
                message: "Cannot cancel booking after the event has started",
            };
        }

        // 7. Cancel booking
        const updatedBooking = await client.query(
            `UPDATE bookings
             SET status = 'cancelled',
                 updated_at = NOW()
             WHERE id = $1
             RETURNING *`,
            [bookingId]
        );

        // 8. Restore available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [booking.tickets_booked, eventId]
        );

        // 9. Commit transaction
        await client.query("COMMIT");

        return {
            statusCode: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: updatedBooking.rows[0],
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

export const bookingService = {
    createBookingInDB,
    getUserBookingsFromDB,
    cancelBookingFromDB

};