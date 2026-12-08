import { Router } from "express";
import { userController } from './auth.controller';
import auth from "../../middleware/auth.middleware";

const router= Router()

router.post("/signup",userController.signupUser)
router.post('/login',userController.loginUser)
router.get("/",auth, userController.getAllUsers)

export const user_route=router