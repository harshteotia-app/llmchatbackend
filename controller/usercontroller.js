import User from "../models/usermodels.js";
import jwt from "jsonwebtoken";


// Generate JWT Token

const generateToken = (userId) => {

    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

};


// Cookie Options

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
};
export const signup = async (req, res) => {

    try {

        const { name, email, password } = req.body;


        // Check Required Fields

        if (!name || !email || !password) {

            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });

        }


        // Validate Password

        if (password.length < 8) {

            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });

        }


        // Check Existing User

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {

            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });

        }


        // Create User

        const user = await User.create({
            name,
            email,
            password
        });


        // Generate Token

        const token = generateToken(user._id);


        // Set Cookie

        res.cookie("token", token, cookieOptions);


        return res.status(201).json({

            success: true,

            message: "User registered successfully",

            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }

        });


    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });

        }

        return res.status(500).json({
            success: false,
            message: "Signup failed",
            error: error.message
        });

    }

};
export const login = async (req, res) => {

    try {

        const { email, password } = req.body;


        // Check Required Fields

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });

        }


        // Find User

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");


        if (!user) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });

        }


        // Compare Password

        const isMatch = await user.comparePassword(password);


        if (!isMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });

        }


        // Generate Token

        const token = generateToken(user._id);


        // Set Cookie

        res.cookie("token", token, cookieOptions);


        return res.status(200).json({

            success: true,

            message: "Login successful",

            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }

        });


    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Login failed",
            error: error.message
        });

    }

};
export const logout = async (req, res) => {

    try {

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });


        return res.status(200).json({

            success: true,

            message: "Logout successful"

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Logout failed",

            error: error.message

        });

    }

};export const profile = async (req, res) => {

    try {

        // User ID comes from Auth Middleware

        const userId = req.user.id;


        const user = await User.findById(userId);


        if (!user) {

            return res.status(404).json({

                success: false,

                message: "User not found"

            });

        }


        return res.status(200).json({

            success: true,

            message: "Profile fetched successfully",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Unable to fetch profile",

            error: error.message

        });

    }

};
