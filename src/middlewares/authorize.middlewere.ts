
import type { Request, Response, NextFunction } from "express";

type UserRole = "attendee" | "organizer";

const authorize = (...allowedRoles: UserRole[]) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        // Check authentication
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access",
            });
        }

        // Check user role
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Forbidden! You don't have permission.",
            });
        }

        next();
    };
};

export default authorize;
