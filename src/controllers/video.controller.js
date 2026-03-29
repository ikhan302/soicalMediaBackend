import { uploadFile } from "../utils/cloudinary.js"
import { Video } from "../models/video.model.js"

const getAllVideos = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            query,
            sortBy = "createdAt",
            sortType = "desc",
            userId
        } = req.query;

        const skip = (page - 1) * limit;

        const matchStage = {
            isPublished: true
        }

        if (query) {
            matchStage.title = { $regex: query, $options: "i" };
        }

        if (userId) {
            matchStage.owner = userId;
        }

        const sortStage = {
            [sortBy]: sortType === "asc" ? 1 : -1
        }

        const videos = await Video.aggregate([
            { $match: matchStage },
            { $sort: sortStage },
            { $skip: Number(skip) },
            { $limit: Number(limit) },

            {
                $lookup: {
                    from: "users",
                    localField: "owner",
                    foreignField: "_id",
                    as: "ownerDetails"
                }
            },
            { $unwind: "$ownerDetails" },

            {
                $project: {
                    title: 1,
                    thumbnail: 1,
                    views: 1,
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
            results: videos.length,
            data: videos
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}
const publishAVideo = async (req, res) => {
    try {
        const { title, description } = req.body

        if (!title || !description) {
            return res
                .status(400)
                .json({
                    message: "Title and description are required"
                })
        }

        const videoFile = req.file.path
        const thumbnail = req.file.path

        if (!videoFile || !thumbnail) {
            return res
                .status(400)
                .json({
                    message: "Video file and thumbnail are required"
                })
        }

        const videoPath = await uploadFile(videoFile)
        const thumbnailPath = await uploadFile(thumbnail)

        const video = await Video.create({
            title,
            description,
            videoFile: videoPath.url,
            thumbnail: thumbnailPath.url,
            duration: videoPath.duration,
            owner: req.user._id,
            isPublished: true
        })

        return res
            .status(201)
            .json({
                success: true,
                data: video
            })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const getVideoById = async (req, res) => {
    try {
        const { videoId } = req.params

        const video = await Video.findById(videoId)

        if (!video || !video.isPublish) {
            return res.status(404).json({
                message: "Video not found"
            })
        }

        video.views += 1;

        await video.save({ validateBeforeSave: false })

        return res
            .status(200)
            .json({
                data: video,
                success: 200,
                message: "fetch video successfully"
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }


}

const updateVideo = async (req, res) => {
    try {
        const { videoId } = req.params;
        const { title, description, thumbnail } = req.body;

        const video = await Video.findById(videoId)

        if (!video) {
            return res.status(404).json({ message: "Video not found" })
        }

        if (video.owner !== req.user._id) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }
        if (title) video.title = title;
        if (description) video.description = description;

        if (thumbnail) {
            const path = req.file.path
            const uploadedThumbnail = await uploadFile(path);
            video.thumbnail = uploadedThumbnail.url;
        }

        await video.save()

        return res
            .status(200)
            .json({
                success: true,
                data: video
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const deleteVideo = async (req, res) => {
    try {
        const { videoId } = req.params

        const video = await Video.findById(videoId)
        if (!video) {
            return res.status(404).json({ message: "Video not found" })
        }

        if (video.owner !== req.user._id) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }

        await video.deleteOne()

        return res.status(200).json({
            success: true,
            message: "Video deleted successfully"
        })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const togglePublishStatus = async (req, res) => {
    try {
        const { videoId } = req.params
        const video = await Video.findById(videoId)
        if (!video) {
            return res.status(404).json({ message: "Video not found" })
        }

        if (video.owner !== req.user._id) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }

        video.isPublished = !video.isPublished;
        await video.save({ validateBeforeSave: false });

        return res
            .status(200)
            .json({
                success: true,
                isPublished: video.isPublished
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}