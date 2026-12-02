
import mongoose from "mongoose";

const chatSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    title: {
        type: String,
        default: "New Chat",
        trim: true
    },

    tokenLimit: {
        type: Number,
        default: 100000,
        min: 1
    },

    tokensUsed: {
        type: Number,
        default: 0,
        min: 0
    },

    // Conversation Summary
    summary: {
        type: String,
        default: ""
    },

    // Last Message Included In Summary
    lastSummarizedAt: {
        type: Date,
        default: null
    },
    lastSummarizedMessageId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
}

}, { timestamps: true });


// Composite Index

chatSchema.index({
    user: 1,
    updatedAt: -1
});


const Chat = mongoose.model("Chat", chatSchema);

export default Chat;
