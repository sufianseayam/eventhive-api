import type { Request, Response } from 'express';
import { authService } from './user.service';


const signupUser=async(req:Request,res:Response)=>{
    const body = req.body;

    if (
        typeof body !== "object" ||
        body === null ||
        Array.isArray(body) ||
        typeof body.name !== "string" ||
        body.name.trim() === "" ||
        typeof body.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ||
        typeof body.password !== "string" ||
        body.password.length === 0 ||
        (body.role !== undefined &&
            body.role !== "attendee" &&
            body.role !== "organizer")
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid signup data",
        });
        return;
    }

    try {
        const result=await authService.createUserIntoDb({
            name: body.name.trim(),
            email: body.email.trim().toLowerCase(),
            password: body.password,
            role: body.role ?? "attendee",
        })
        res.status(201).json({
             success: true,
            message: "User registered successfully",
            data:result.rows[0]
        })
    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505"
        ) {
            res.status(409).json({
                success: false,
                message: "Email is already registered",
            });
            return;
        }

        res.status(500).json({
            success: false,
            message: "Unexpected error",
        });
        
    }
}

const loginUser=async(req:Request, res:Response)=>{
 try {
       const result =await authService.loginIntoDb(req.body)
     res.status(200).json({
      success: true,
      message: "User login successfully!",
      data: result,
    });
 } catch (error:any) {
      res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
 }
} 

export const userController={
    signupUser,
    loginUser
}
