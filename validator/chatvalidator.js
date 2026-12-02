
import Joi from "joi";


// 1. Create Chat Validator

export const createChatValidator = Joi.object({

    title: Joi.string()
        .trim()
        .max(100)
        .allow("")
        .optional()
        .messages({
            "string.base": "Chat title must be a string",
            "string.max": "Chat title cannot exceed 100 characters"
        })

});


// 2. Chat ID Validator

export const chatIdValidator = Joi.object({

    chatId: Joi.string()
        .hex()
        .length(24)
        .required()
        .messages({
            "string.hex": "Invalid Chat ID",
            "string.length": "Chat ID must be 24 characters long",
            "any.required": "Chat ID is required"
        })

});
