import Joi from "joi";

// Validate New Message
export const createMessageValidator = Joi.object({

    content: Joi.string()
        .trim()
        .min(1)
        .max(10000)
        .required()
        .messages({
            "string.empty": "Message cannot be empty",
            "string.min": "Message cannot be empty",
            "string.max": "Message cannot exceed 10000 characters",
            "any.required": "Message content is required"
        })

});