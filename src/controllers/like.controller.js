import { Like } from "../models/like.model.js"
const toggleVideoLike = async (req, res) => {
    try {
        const { videoId } = req.params

        const exitingLike = await Like.findById({
            vide0: videoId,
            likedBy: req.user._id
        })

        if (exitingLike) {
            await exitingLikedeleteOne()

            return res
                .status(200)
                .json({
                    success: true,
                    subscribed: false,
                    message: "Unlikesuccessfully"
                })
        }

        await Like.create({
            video: videoId,
            likedBy: req.user._id
        })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const toggleCommentLike = async (req, res) => {

    try {
        const { commentId } = req.params

        const exitingLike = await Like.findById({
            comment: commentId,
            likedBy: req.user._id
        })

        if (exitingLike) {
            await exitingLike.deleteOne()

            return res.status(200).json({
                success: true,
                liked: false,
                message: "Comment unliked"
            })
        }

        await Like.create({
            likedBy: req.user._id,
            comment: commentId,
        })


    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const toggleTweetLike = async (req, res) => {

    try {
        const { tweetId } = req.params

        const exitingLike = await Like.findById({
            likedBy: req.user._id,
            tweet: tweetId
        })

        if (exitingLike) {
            await exitingLike.deleteOne()

            return res.status(200).json({
                success: true,
                liked: false,
                message: "Tweet unliked"
            })
        }


        await Like.create({
            likedBy: req.user._id,
            tweet: tweetId
        })

        return res.status(200).json({
            success: true,
            liked: true,
            message: "Tweet liked"
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}


const getLikedVideos = async (req, res) => {

    try {

        const userId = req.user._id;

        const likedVideos = await Like.aggregate([
            {
                $match: {
                    likedBy: new mongoose.Types.ObjectId(userId),
                    video: { $exists: true }
                }
            },
            {
                $lookup: {
                    from: "videos",
                    localField: "video",
                    foreignField: "_id",
                    as: "videoDetails"
                }
            },
            { $unwind: "$videoDetails" },
            {
                $lookup: {
                    from: "users",
                    localField: "videoDetails.owner",
                    foreignField: "_id",
                    as: "ownerDetails"
                }
            },
            { $unwind: "$ownerDetails" },
            {
                $project: {
                    _id: 0,
                    videoId: "$videoDetails._id",
                    title: "$videoDetails.title",
                    thumbnail: "$videoDetails.thumbnail",
                    views: "$videoDetails.views",
                    owner: {
                        _id: "$ownerDetails._id",
                        username: "$ownerDetails.username",
                        avatar: "$ownerDetails.avatar"
                    }
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            results: likedVideos.length,
            data: likedVideos
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
    //TODO: get all liked videos
}

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}