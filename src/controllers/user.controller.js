import { User } from "../models/user.model.js";
import { uploadFile } from "../utils/cloudinary.js";

const getCurrentUser = async (req, res) => {
    try {
        return res
            .status(200)
            .json({
                success: true,
                data: req.user
            })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body

        if (!newPassword || !oldPassword) {
            return res
                .status(400)
                .json({
                    message: "all feilds required!!"
                })
        }

        const user = await User.findById(req.user._id)

        const isPasswordCorrect = await user.matchPassword(oldPassword)

        if (!isPasswordCorrect) {
            return res
                .status(400)
                .json({
                    message: "old password is not correct!!"
                })
        }

        user.password = newPassword
        await user.save({ validateBeforeSave: false })

        return res
            .status(200)
            .json({
                message: "password change succcessfully!!"
            })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const updateDetails = async (req, res) => {
    try {
        const { fullName, email } = req.body

        if (!fullName || !email) {
            return res
                .status(400)
                .json({
                    message: "all feilds are required!!"
                })
        }

        const isEmailExit = await User.findOne(email)

        if (isEmailExit) {
            return res
                .status(400)
                .json({
                    message: "email already exits"
                })
        }

        const user = await User.findByIdAndUpdate(req.user._id,
            { $set: { fullName, email } },
            { new: true }).select("-password -refreshToken")

        return res
            .status(200)
            .json({
                user,
                message: "account detail sucessfully updated"
            })


    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const uploadAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res
                .status(400)
                .json({
                    message: "Avatar file is missing"
                })
        }

        const path = req.file.path
        if (!path) {
            return res.status(400).json({ message: "Product image is required" });
        }

        const image = await uploadFile(path)

        const user = await User.findByIdAndUpdate(req.user._id,
            { $set: { avatar: { url: image.secure_url, public_id: image.public_id } } },
            { new: true }
        )

        return res
            .status(200)
            .json({
                user,
                message: "avatar uploaded!!"
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const uploadCoverImage = async (req, res) => {
    try {
        if (!req.file) {
            return res
                .status(400)
                .json({
                    message: "cover image file is missing"
                })
        }

        const path = req.file.path

        if (!path) {
            return res.status(400).json({ message: "Product image is required" });
        }

        const image = await uploadFile(path)

        const user = await User.findByIdAndUpdate(req.user._id,
            { $set: { coverImage: { url: image.secure_url, public_id: image.public_id } } },
            { new: true }
        )

        return res
            .status(200)
            .json({
                user,
                message: "coverImage uploaded!!"
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const getUserChannelProfile = async (req, res) => {
    try {
        const { username } = req.params;

        if (!username?.trim()) {
            return res
                .status(400)
                .json({
                    message: "username is missing"
                })
        }


        const channel = await User.aggregate([

            {
                $match: {
                    username: username
                }
            },


            {
                $lookup: {
                    from: "subscriptions",
                    localField: "_id",
                    foreignField: "channel",
                    as: "subscribers"
                }
            },


            {
                $lookup: {
                    from: "subscriptions",
                    localField: "_id",
                    foreignField: "subscriber",
                    as: "subscribedTo"
                }
            },


            {
                $lookup: {
                    from: "videos",
                    let: { channelId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$owner", "$$channelId"] },
                                        { $eq: ["$isPublished", true] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: "videos"
                }
            },


            {
                $addFields: {
                    subscribersCount: { $size: "$subscribers" },
                    subscribedToCount: { $size: "$subscribedTo" },
                    videosCount: { $size: "$videos" },

                    isFollowing: {
                        $cond: {
                            if: { $in: [req.user._id, "$subscribers.subscriber"] },
                            then: true,
                            else: false
                        }
                    }
                }
            },


            {
                $project: {
                    password: 0,
                    refreshToken: 0,
                    subscribers: 0,
                    subscribedTo: 0,
                }
            }
        ]);

        if (!channel?.length) {
            return res
                .status(404)
                .json({
                    message: "Channel not found"
                });
        }

        return res
            .status(200)
            .json({
                success: true,
                data: channel[0]
            })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const getWatchHistory = async (req, res) => {
    try {
        const user = await User.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(req.user._id)
                }
            }, {
                $lookup: {
                    from: "videos",
                    localField: "watchHistory",
                    foreignField: "_id",
                    as: "watchHistory",
                    pipeline: [{
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [{
                                $project: {
                                    fullName: 1,
                                    username: 1,
                                    avatar: 1,
                                }
                            }, {
                                $addFields: {
                                    owner: {
                                        $first: "$owner"
                                    }
                                }
                            }]
                        }
                    }]
                }
            }
        ])

        return res
            .status(200)
            .json({
                success: 200,
                data: user[0].watchHistory,
                message: "watch history fetch successfully"
            })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

export {
    getCurrentUser,
    changePassword,
    updateDetails,
    uploadAvatar,
    uploadCoverImage,
    getUserChannelProfile,
    getWatchHistory
}
