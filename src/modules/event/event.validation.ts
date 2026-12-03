import type { Request, Response, NextFunction } from "express";

const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
];

export const validateCreateEvent = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({
            success: false,
            message: "Invalid request body",
        });
    }

    const requiredFields = [
        "title",
        "description",
        "category",
        "date",
        "location",
        "total_seats",
        "price",
    ];
    const fields = Object.keys(body);

    if (
        fields.length !== requiredFields.length ||
        fields.some((field) => !requiredFields.includes(field))
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid event fields",
        });
    }

    for (const field of ["title", "description", "category", "location"]) {
        if (typeof body[field] !== "string" || body[field].trim() === "") {
            return res.status(400).json({
                success: false,
                message: `${field} must be a non-empty string`,
            });
        }
    }

    if (
        typeof body.date !== "string" ||
        Number.isNaN(Date.parse(body.date))
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid event date",
        });
    }

    if (!Number.isInteger(body.total_seats) || body.total_seats <= 0) {
        return res.status(400).json({
            success: false,
            message: "total_seats must be a positive integer",
        });
    }

    if (
        typeof body.price !== "number" ||
        !Number.isFinite(body.price) ||
        body.price < 0
    ) {
        return res.status(400).json({
            success: false,
            message: "price must be a non-negative number",
        });
    }

    next();
};

export const validateUpdateEvent = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const body = req.body;

    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid request body",
        });
    }

    const fields = Object.keys(body);

    // Empty body validation
    if (fields.length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one field is required",
        });
    }

    // Reject unknown fields
    const invalidFields = fields.filter(
        (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Invalid fields: ${invalidFields.join(", ")}`,
        });
    }

    // Validate string fields
    const stringFields = [
        "title",
        "description",
        "category",
        "location",
    ];

    for (const field of stringFields) {
        if (
            body[field] !== undefined &&
            (
                typeof body[field] !== "string" ||
                body[field].trim().length === 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: `${field} must be a non-empty string`,
            });
        }
    }

    // Validate date
    if (body.date !== undefined) {
        if (
            typeof body.date !== "string" ||
            Number.isNaN(Date.parse(body.date))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid event date",
            });
        }
    }

    // Validate total seats
    if (body.total_seats !== undefined) {
        if (
            !Number.isInteger(body.total_seats) ||
            body.total_seats <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "total_seats must be a positive integer",
            });
        }
    }

    // Validate price
    if (body.price !== undefined) {
        if (
            typeof body.price !== "number" ||
            !Number.isFinite(body.price) ||
            body.price < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "price must be a non-negative number",
            });
        }
    }

    next();
};