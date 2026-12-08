import type { RequestHandler } from "express";
import type { UserRole } from "../modules/auth/auth.interface.js";

const authorize = (...allowedRoles: UserRole[]): RequestHandler =>
    (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Unauthorized access",
            });
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: "Forbidden! You don't have permission.",
            });
            return;
        }

        next();
    };

export default authorize;
