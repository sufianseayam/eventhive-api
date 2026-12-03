import type { NextFunction, Request, Response } from "express";
import jwt, { decode } from "jsonwebtoken"
import config from "../config/env";

const auth = (req: Request, res: Response, next: NextFunction) => {
const token=req.headers.authorization
if(!token){
     res.status(402).json({
            success: false,
            message: "Unauthorized access",
        });
}
 const decode=jwt.verify(token as string,config.jwt_secret)
console.log(decode);


    next();
}

export default auth;
