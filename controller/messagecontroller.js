import Chat from "../models/chatmodels.js";
import Message from "../models/messagemodel.js";
import generateAIResponse from "../services/aiService.js";
import updateChatSummary from "../services/summaryService.js";


// Estimate Tokens

const estimateTokens = (text) => {

    return Math.ceil(text.length / 4);

};


// 1. Send Message



export const sendMessage = async (req, res) => {
    let reservedTokens = 0;
    let chatId;
    let userId;
    let message;
    let assistantMessage;

    try {
        userId = req.user.id;
        chatId = req.params.chatId;
        const { content } = req.body;

        // Check Chat Ownership
        const chat = await Chat.findOne({
            _id: chatId,
            user: userId
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            });
        }

        // Estimate User Tokens
        const tokens = estimateTokens(content);

        // Reserve User Tokens
        const updatedChat = await Chat.findOneAndUpdate(
            {
                _id: chatId,
                user: userId,
                $expr: {
                    $lte: [
                        { $add: ["$tokensUsed", tokens] },
                        "$tokenLimit"
                    ]
                }
            },
            { $inc: { tokensUsed: tokens } },
            { new: true }
        );

        if (!updatedChat) {
            return res.status(429).json({
                success: false,
                message: "Chat token limit exceeded"
            });
        }

        reservedTokens = tokens;

        // Generate Prompt Using Summary + Current Message
        const prompt = `
You are a helpful AI assistant.

Previous conversation summary:
${chat.summary || "No previous conversation context available."}

Current user message:
${content}

Instructions:
1. Use the previous summary to understand the conversation context.
2. Answer the current user message clearly and accurately.
3. Do not invent information.
`;

        // Generate Gemini Response
        const assistantReply = await generateAIResponse(prompt);

        if (!assistantReply || !assistantReply.trim()) {
            throw new Error("Gemini returned an empty response");
        }

        // Estimate Assistant Tokens
        const assistantTokens = estimateTokens(assistantReply);

        // Reserve Assistant Tokens
        const finalChat = await Chat.findOneAndUpdate(
            {
                _id: chatId,
                user: userId,
                $expr: {
                    $lte: [
                        { $add: ["$tokensUsed", assistantTokens] },
                        "$tokenLimit"
                    ]
                }
            },
            { $inc: { tokensUsed: assistantTokens } },
            { new: true }
        );

        if (!finalChat) {
            // Rollback User Token Reservation
            await Chat.updateOne(
                { _id: chatId, user: userId },
                { $inc: { tokensUsed: -reservedTokens } }
            );

            reservedTokens = 0;

            return res.status(429).json({
                success: false,
                message: "Not enough remaining tokens for the AI response"
            });
        }

        reservedTokens += assistantTokens;

        // Create User Message
        message = await Message.create({
            chat: chatId,
            user: userId,
            role: "user",
            content: content,
            tokensUsed: tokens
        });

        // Create Assistant Message
        assistantMessage = await Message.create({
            chat: chatId,
            user: userId,
            role: "assistant",
            content: assistantReply,
            tokensUsed: assistantTokens
        });

        // All Messages Saved Successfully
        reservedTokens = 0;

        // Update Conversation Summary
        await updateChatSummary(chatId);

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: {
                messages: [message, assistantMessage],
                tokensUsed: finalChat.tokensUsed,
                tokenLimit: finalChat.tokenLimit,
                remainingTokens:
                    finalChat.tokenLimit - finalChat.tokensUsed
            }
        });

    } catch (error) {

        // Delete Saved Messages If Request Fails
        try {
            if (assistantMessage) {
                await Message.deleteOne({
                    _id: assistantMessage._id,
                    chat: chatId,
                    user: userId
                });
            }

            if (message) {
                await Message.deleteOne({
                    _id: message._id,
                    chat: chatId,
                    user: userId
                });
            }
        } catch (deleteError) {
            console.error(
                "Message cleanup failed:",
                deleteError.message
            );
        }

        // Rollback Reserved Tokens
        if (reservedTokens > 0) {
            try {
                await Chat.updateOne(
                    { _id: chatId, user: userId },
                    { $inc: { tokensUsed: -reservedTokens } }
                );
            } catch (rollbackError) {
                console.error(
                    "Token rollback failed:",
                    rollbackError.message
                );
            }
        }

        return res.status(500).json({
            success: false,
            message: "Unable to send message",
            error: error.message
        });
    }
};




// 2. Get Messages

export const getMessages = async (req, res) => {

    try {

        const userId = req.user.id;

        const { chatId } = req.params;


        // Check Chat Ownership

        const chat = await Chat.findOne({

            _id: chatId,

            user: userId

        });


        if (!chat) {

            return res.status(404).json({

                success: false,

                message: "Chat not found"

            });

        }


        // Fetch Messages

        const messages = await Message.find({

            chat: chatId,

            user: userId

        })
        .sort({ createdAt: 1 })
        .select("-__v");


        return res.status(200).json({

            success: true,

            count: messages.length,

            messages

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Unable to fetch messages",

            error: error.message

        });

    }

};
