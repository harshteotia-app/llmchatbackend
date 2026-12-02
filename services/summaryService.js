

import Chat from "../models/chatmodels.js";
import Message from "../models/messagemodel.js";
import generateAIResponse from "./aiService.js";

const updateChatSummary = async (chatId) => {
    try {
        const chat = await Chat.findById(chatId);

        if (!chat) {
            throw new Error("Chat not found");
        }

        // Find messages that haven't been summarized yet
        let messageQuery = {
            chat: chatId
        };

        if (chat.lastSummarizedAt && chat.lastSummarizedMessageId) {
            messageQuery = {
                chat: chatId,
                $or: [
                    {
                        createdAt: {
                            $gt: chat.lastSummarizedAt
                        }
                    },
                    {
                        createdAt: chat.lastSummarizedAt,
                        _id: {
                            $gt: chat.lastSummarizedMessageId
                        }
                    }
                ]
            };
        }

        const messages = await Message.find(messageQuery)
            .sort({ createdAt: 1, _id: 1 })
            .limit(10);

        // Summarize only after 10 new messages
        if (messages.length < 10) {
            return;
        }

        const conversation = messages.map((msg) => {
            return `${msg.role}: ${msg.content}`;
        }).join("\n");

        const prompt = `
You are a conversation summarization assistant.

Create an updated summary of this conversation.

Previous summary:
${chat.summary || "No previous summary available."}

New conversation messages:
${conversation}

Instructions:
1. Combine the previous summary with the new messages.
2. Preserve important facts, context, preferences, and decisions.
3. Remove unnecessary repetition.
4. Do not invent information.
5. Return only the updated summary.
`;

        const newSummary = await generateAIResponse(prompt);

        if (!newSummary || !newSummary.trim()) {
            throw new Error("Gemini returned an empty summary");
        }

        chat.summary = newSummary.trim();

        const lastMessage = messages[messages.length - 1];

        chat.lastSummarizedAt = lastMessage.createdAt;
        chat.lastSummarizedMessageId = lastMessage._id;

        await chat.save();

        console.log("Chat summary updated successfully");

    } catch (error) {
        console.error("Summary generation failed:", error.message);
    }
};

export default updateChatSummary;
