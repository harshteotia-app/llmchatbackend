import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import userRoutes from "./routes/userroutes.js";
import chatRoutes from "./routes/chatroutes.js";

import messageRoutes from "./routes/messageroutes.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/user", userRoutes);

app.use("/api/chats", chatRoutes);

app.use("/api/messages", messageRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ChatGPT Backend is Running"
    });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {

    try {

        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Server startup failed:", error.message);
        process.exit(1);

    }

};

startServer();