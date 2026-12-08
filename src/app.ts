import express, { Application,type Request,type Response } from "express";
import cors from "cors"
import { user_route } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import { bookingRouter } from "./modules/booking/booking.route";
import errorHandler from "./middleware/error.middleware";

const app: Application=express();
app.use(cors({origin:"http://localhost:8000"}))
app.use(express.json())

app.use("/api/v1/auth",user_route)

app.use("/api/v1/events",eventRouter)

app.use("/api/v1/bookings",bookingRouter)

app.use(errorHandler);

export default app;