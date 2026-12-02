import Chat from "../models/chatmodels.js";
import Message from "../models/messagemodel.js";


// 1. Get Recent 20 Chats

export const getRecentChats = async (req, res) => {

    try {

        const userId = req.user.id;

        const chats = await Chat.find({
            user: userId
        })
        .sort({ updatedAt: -1 })
        .limit(20)
        .select("-__v");


        return res.status(200).json({

            success: true,

            count: chats.length,

            chats

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Unable to fetch recent chats",

            error: error.message

        });

    }

};


// 2. Get Single Chat

export const getChat = async (req, res) => {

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

            chat: chat._id,

            user: userId

        })
        .sort({ createdAt: 1 })
        .select("-__v");


        return res.status(200).json({

            success: true,

            chat,

            messages

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Unable to fetch chat",

            error: error.message

        });

    }

};


// 3. Create New Chat

export const createChat = async (req, res) => {

    try {

        const userId = req.user.id;

        const { title } = req.body;


        const chat = await Chat.create({

            user: userId,

            title: title?.trim() || "New Chat"

        });


        return res.status(201).json({

            success: true,

            message: "Chat created successfully",

            chat

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Unable to create chat",

            error: error.message

        });

    }

};


// 4. Delete Chat

export const deleteChat = async (req, res) => {

    try {

        const userId = req.user.id;

        const { chatId } = req.params;


        // Check Ownership Before Deleting

        const chat = await Chat.findOneAndDelete({

            _id: chatId,

            user: userId

        });


        if (!chat) {

            return res.status(404).json({

                success: false,

                message: "Chat not found"

            });

        }


        // Delete All Messages Of This Chat

        await Message.deleteMany({

            chat: chat._id,

            user: userId

        });


        return res.status(200).json({

            success: true,

            message: "Chat and its messages deleted successfully"

        });


    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Unable to delete chat",

            error: error.message

        });

    }

};