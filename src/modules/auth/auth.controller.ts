import type { Request, Response } from 'express';
import { authService, InvalidCredentialsError } from './auth.service.js';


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
    const body = req.body;
    if (
        typeof body !== "object" ||
        body === null ||
        Array.isArray(body) ||
        typeof body.email !== "string" ||
        typeof body.password !== "string" ||
        body.email.trim() === "" ||
        body.password.length === 0
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid login data",
        });
        return;
    }

 try {
       const result =await authService.loginIntoDb({
        email: body.email.trim().toLowerCase(),
        password: body.password,
       })
     res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
 } catch (error: unknown) {
      if (error instanceof InvalidCredentialsError) {
        res.status(401).json({
          success: false,
          message: "Invalid credentials",
        });
        return;
      }

      res.status(500).json({
      success: false,
      message: "Unexpected error",
    });
 }
} 

const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await authService.getAllUsers();
        res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: users,
        });
    } catch (error: unknown) {
        console.error("Failed to retrieve users:", error);
        res.status(500).json({
            success: false,
            message: "Unexpected error",
        });
    }
};

export const userController={
    signupUser,
    loginUser,
    getAllUsers

}
