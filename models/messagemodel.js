import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({

    chat: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chat",
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    role: {
        type: String,
        enum: ["user", "assistant", "system"],
        required: true
    },

    content: {
        type: String,
        required: true,
        trim: true
    },

    tokensUsed: {
        type: Number,
        default: 0,
        min: 0
    }

}, { timestamps: true });


// Composite Index

messageSchema.index({
    chat: 1,
    createdAt: 1
});


const Message = mongoose.model("Message", messageSchema);

export default Message;