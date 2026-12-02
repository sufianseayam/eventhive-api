import express, { Application,type Request,type Response } from "express";
import cors from "cors"
import { userRoute } from "./modules/auth/user.route";

const app: Application=express();
app.use(cors({origin:"http://localhost:8000"}))
app.use(express.json())

app.use("/api/v1/auth",userRoute)
app.use("/api/v1/auth",userRoute)

export default app;