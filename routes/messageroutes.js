import express from "express";

import authMiddleware from "../middleware/authmiddleware.js";
import validate from "../middleware/validatemiddleware.js";


import {
    sendMessage,
    getMessages
} from "../controller/messagecontroller.js";

import { chatIdValidator } from "../validator/chatvalidator.js";

import { createMessageValidator } from "../validator/messagevalidator.js";


const router = express.Router();


// Authentication

router.use(authMiddleware);


// Get All Messages Of A Chat

router.get(
    "/:chatId",
    validate(chatIdValidator, "params"),
    getMessages
);


// Send New Message

router.post(
    "/:chatId",
    validate(chatIdValidator, "params"),
    validate(createMessageValidator),
    sendMessage
);


export default router;