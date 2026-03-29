import mongoose from "mongoose"
import { Subcription } from "../models/subscription.model.js"

const toggleSubscription = async (req, res) => {
    try {
        const channelId = req.params
        const subscriberId = req.body

        if (channelId == subscriberId) {
            return res
                .status(400)
                .json({
                    message: "You cannot subscribe to yourself"
                })
        }

        const exitingSub = await Subcription.findOne({
            subscriber: subscriberId,
            channel: channelId
        })

        if (exitingSub) {
            await Subcription.deleteOne({
                _id: exitingSub._id
            })

            return res
                .status(200)
                .json({
                    success: true,
                    subscribed: false,
                    message: "Unsubscribed successfully"
                })
        }

        await Subcription.create({
            subscriber: subscriberId,
            channel: channelId
        })

        return res
            .status(200)
            .json({
                success: true,
                subscribed: true,
                message: "Subscribed successfully"
            })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const getUserChannelSubscribers = async (req, res) => {
    try {
        const { channelId } = req.params

        const subscribers = await Subcription.aggregate([
            {
                $match: {
                    channel: new mongoose.Types.ObjectId(channelId)
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "subscriber",
                    foreignField: "_id",
                    as: "subscriberDetails"
                }
            },
            {
                $unwind: "$subscriberDetails"
            },
            {
                $project: {
                    _id: 0,
                    subscriberId: "$subscriberDetails._id",
                    username: "$subscriberDetails.username",
                    avatar: "$subscriberDetails.avatar"
                }
            }
        ])

        return res
            .status(200)
            .json({
                success: true,
                data: subscribers,
                count: subscribers.length
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const getSubscribedChannels = async (req, res) => {
    try {
        const { subscriberId } = req.params

        const subscribedChannels = await Subcription.aggregate([
            {
                $match: {
                    subscriber: new mongoose.Types.ObjectId(subscriberId)
                }
            },
            {
                $lookup: {
                    from: "user",
                    localField: "channel",
                    foreignField: "_id",
                    as: "channelsSubcribeToDetails"
                }
            },
            {
                $unwind: "$channelsSubcribeToDetails"
            },
            {
                $project: {
                    _id: 0,
                    channelId: "$channelsSubcribeToDetails._id",
                    username: "$channelsSubcribeToDetails.username",
                    fullName: "$channelsSubcribeToDetails.fullName",
                    avatar: "$channelsSubcribeToDetails.avatar",
                    coverImage: "$channelsSubcribeToDetails.coverImage",
                    createdAt: "$channelsSubcribeToDetails.createdAt"
                }
            }
        ])

        return res
            .status(200)
            .json({
                success: true,
                count: subscribedChannels.length,
                data: subscribedChannels
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}