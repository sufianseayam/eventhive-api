import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import { pool } from "../config/db.js";
import type { UserRole } from "../modules/auth/auth.interface.js";

const auth: RequestHandler = async (req, res, next) => {
    const authorization = req.get("authorization");
    const bearerMatch = authorization
        ? /^Bearer\s+(\S+)$/i.exec(authorization.trim())
        : null;
    const token = authorization
        ? bearerMatch
            ? bearerMatch[1]
            : /\s/.test(authorization.trim())
                ? undefined
                : authorization.trim()
        : undefined;

    if (!token) {
        res.status(401).json({
            success: false,
            message: "Unauthorized access",
        });
        return;
    }

    let payload: unknown;
    try {
        payload = jwt.verify(token, config.jwt_secret);
    } catch {
        res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
        return;
    }

    if (
        typeof payload !== "object" ||
        payload === null ||
        !("id" in payload) ||
        typeof payload.id !== "number" ||
        !Number.isSafeInteger(payload.id) ||
        payload.id <= 0 ||
        !("role" in payload) ||
        (payload.role !== "attendee" && payload.role !== "organizer")
    ) {
        res.status(401).json({
            success: false,
            message: "Invalid token payload",
        });
        return;
    }

    try {
        const user = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [payload.id],
        );
        if (user.rowCount !== 1) {
            res.status(401).json({
                success: false,
                message: "User no longer exists",
            });
            return;
        }

        req.user = {
            id: payload.id,
            role: payload.role as UserRole,
        };
        next();
    } catch (error: unknown) {
        next(error);
    }
};

export default auth;
