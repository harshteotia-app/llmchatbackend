import express from "express";
import validate from "../middleware/validatemiddleware.js";

import {
    signupValidator,
    loginValidator
} from "../validator/uservalidator.js";


import {
    signup,
    login,
    logout,
    profile
} from "../controller/usercontroller.js";

import authMiddleware from "../middleware/authmiddleware.js";


const router = express.Router();


// Signup

router.post(
    "/signup",
    validate(signupValidator),
    signup
);

router.post(
    "/login",
    validate(loginValidator),
    login
);


// Logout

router.post("/logout", logout);


// Profile (Protected Route)

router.get("/profile", authMiddleware, profile);


export default router;