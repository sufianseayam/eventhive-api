import express, { Application,type Request,type Response } from "express";
import cors from "cors"
import type {} from "./middleware/index.js";
import { initDb } from "./config/db.js";
import { user_route } from "./modules/auth/auth.route.js";
import { eventRouter } from "./modules/event/event.route.js";
import { bookingRouter } from "./modules/booking/booking.route.js";
import errorHandler from "./middleware/error.middleware.js";

const app: Application=express();
app.use(cors({origin:"http://localhost:8000"}))
app.use(express.json())

let databaseReady: Promise<void> | undefined;
app.use(async (_req, _res, next) => {
	try {
		databaseReady ??= initDb();
		await databaseReady;
		next();
	} catch (error) {
		databaseReady = undefined;
		next(error);
	}
});

app.use("/api/v1/auth",user_route)

app.use("/api/v1/events",eventRouter)

app.use("/api/v1/bookings",bookingRouter)

app.use(errorHandler);

export default app;