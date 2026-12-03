import { Router } from "express";
import { userController } from './user.controller';
import auth from "../../middlewares/auth.middlewere";

const router= Router()

router.post("/signup",userController.signupUser)
router.post('/login',userController.loginUser)
router.get("/",auth, userController.getAllUsers)

export const user_route=router