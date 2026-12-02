import express from "express";

import authMiddleware from "../middleware/authmiddleware.js";
import validate from "../middleware/validatemiddleware.js";



import {
    getRecentChats,
    getChat,
    createChat,
    deleteChat
} from "../controller/chatcontroller.js";

import {
    createChatValidator,
    chatIdValidator
} from "../validator/chatvalidator.js";


const router = express.Router();


// Authentication For All Chat Routes

router.use(authMiddleware);


// Get Recent 20 Chats

router.get("/recent", getRecentChats);


// Create New Chat

router.post(
    "/",
    validate(createChatValidator),
    createChat
);


// Get Single Chat

router.get(
    "/:chatId",
    validate(chatIdValidator, "params"),
    getChat
);


// Delete Chat

router.delete(
    "/:chatId",
    validate(chatIdValidator, "params"),
    deleteChat
);


export default router;