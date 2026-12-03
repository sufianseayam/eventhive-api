import type { NextFunction, Request, Response } from "express";
import jwt, { decode, JwtPayload } from "jsonwebtoken"
import config from "../config/env";
import { pool } from "../server";

const auth = async(req: Request, res: Response, next: NextFunction) => {
const token=req.headers.authorization
if(!token){
     res.status(402).json({
            success: false,
            message: "Unauthorized access",
        });
}
 const decode=jwt.verify(token as string,config.jwt_secret) as JwtPayload
// console.log(decode);
const user=await pool.query(`
    SELECT FROM users WHERE id=$1`,[decode.id],
);

req.user=decode

if(user.rowCount===0){
      res.status(404).json({
            success: false,
            message: "user not found ",
        });
}

    next();
}

export default auth;
