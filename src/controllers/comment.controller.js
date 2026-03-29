import { Comment } from "../models/comments.model.js"
import { Video } from "../models/video.model.js"
const getVideoComments = async (req, res) => {

    try {
        const { videoId } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const skip = (page - 1) * limit;

        const comments = await Comment.aggregate([
            {
                $match: {
                    video: new mongoose.Types.ObjectId(videoId)
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $skip: Number(skip)
            },
            {
                $limit: Number(limit)
            },
            {
                $lookup: {
                    from: "users",
                    localField: "owner",
                    foreignField: "_id",
                    as: "ownerDetails"
                }
            },
            {
                $unwind: "$ownerDetails"
            },
            {
                $project: {
                    content: 1,
                    createdAt: 1,
                    owner: {
                        _id: "$ownerDetails._id",
                        username: "$ownerDetails.username",
                        avatar: "$ownerDetails.avatar"
                    }
                }
            }
        ])

        return res.status(200).json({
            success: true,
            page: Number(page),
            results: comments.length,
            data: comments
        })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const addComment = async (req, res) => {
    try {
        const videoid = req.params
        const videoExit = await Video.findById(videoid)

        if (!videoExit) {
            return res
                .status(404)
                .json({
                    message: "Video not found"
                })
        }

        const content = req.body

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "Comment content is required"
            })
        }

        const comment = await Comment.create({
            content: content,
            video: videoid,
            owner: req.user._id,
        })

        return res.status(201).json({
            success: true,
            data: comment
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const updateComment = async (req, res) => {
    try {
        const commentId = req.params
        const content = req.body
        const comment = await Comment.findById(commentId)

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "Content is required"
            })
        }

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            })
        }

        if (!comment.owner !== req.user._id) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }

        comment.content = content

        await comment.save()

        return res
            .status(200)
            .json({
                success: true,
                data: comment,
                message: "successfully update comment"
            })


    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const deleteComment = async (req, res) => {
    try {
        const commentId = req.params

        const comment = await Comment.findById(commentId)

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            })
        }

        if (!comment.owner !== req.user._id) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }

        await comment.deleteOne()

        return res
            .status(200)
            .json({
                success: true,
                message: "comment deleted successfully"
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

export {
    getVideoComments,
    addComment,
    updateComment,
    deleteComment
}