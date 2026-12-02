
import Joi from "joi";

// Name Validation
const nameRegex = /^[a-zA-Z][a-zA-Z\s'-]*$/;

// Password Validation
const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;


// Signup Validator
export const signupValidator = Joi.object({

    name: Joi.string()
        .trim()
        .pattern(nameRegex)
        .min(2)
        .max(50)
        .required()
        .messages({
            "string.empty": "Name is required",
            "string.pattern.base": "Name contains invalid characters",
            "string.min": "Name must contain at least 2 characters",
            "string.max": "Name cannot exceed 50 characters",
            "any.required": "Name is required"
        }),

    email: Joi.string()
        .trim()
        .lowercase()
        .email({
            minDomainSegments: 2,
            tlds: { allow: true }
        })
        .max(254)
        .required()
        .messages({
            "string.email": "Please enter a valid email",
            "string.empty": "Email is required",
            "any.required": "Email is required"
        }),

    password: Joi.string()
        .pattern(passwordRegex)
        .required()
        .messages({
            "string.pattern.base":
                "Password must contain uppercase, lowercase, number and special character, with at least 8 characters",
            "string.empty": "Password is required",
            "any.required": "Password is required"
        })

});


// Login Validator
export const loginValidator = Joi.object({

    email: Joi.string()
        .trim()
        .lowercase()
        .email({
            minDomainSegments: 2,
            tlds: { allow: true }
        })
        .required(),

    password: Joi.string()
        .min(8)
        .required()

});
