import express, { Application,type Request,type Response } from "express";
import cors from "cors"

const app: Application=express();
app.use(cors({origin:"http://localhost:8000"}))
app.use(express.json())




app.get("/" ,(req:Request,res:Response)=>{

})

export default app;