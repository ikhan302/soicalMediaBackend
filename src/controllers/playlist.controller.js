import { PlayList } from "../models/playlist.model.js"

const createPlaylist = async (req, res) => {

    try {
        const { name, description } = req.body

        if (!name || name.trim() === "") {
            return res.status(400).json({
                message: "Playlist name is required"
            })
        }
        const playlist = await PlayList.create({
            name,
            description,
            owner: req.user._id,
        })

        return res.status(201).json({
            success: true,
            data: playlist,
            message: "playlisy created successfully"
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const getUserPlaylists = async (req, res) => {

    try {
        const { userId } = req.params

        const playlists = await Playlist.find({ owner: userId })
            .select("name description videos createdAt");

        return res.status(200).json({
            success: true,
            results: playlists.length,
            data: playlists
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const getPlaylistById = async (req, res) => {
    try {
        const { playlistId } = req.params
        const playlist = await PlayList.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(playlistId)
                }
            },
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
                $lookup: {
                    from: "videos",
                    localField: "videos",
                    foreignField: "_id",
                    as: "videoDetails"
                }
            },
            {
                $project: {
                    name: 1,
                    description: 1,
                    createdAt: 1,
                    owner: {
                        _id: "$ownerDetails._id",
                        username: "$ownerDetails.username",
                        avatar: "$ownerDetails.avatar"
                    },
                    videos: {
                        _id: 1,
                        title: 1,
                        thumbnail: 1,
                        views: 1,
                        createdAt: 1
                    }
                }
            }
        ])

        if (!playlist.length) {
            return res.status(404).json({
                message: "Playlist not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: playlist[0]
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const addVideoToPlaylist = async (req, res) => {
    try {
        const { playlistId, videoId } = req.params

        const playlist = await PlayList.findById(playlistId);

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.owner !== req.user._id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        if (playlist.videos.includes(videoId)) {
            return res.status(400).json({
                message: "Video already in playlist"
            });
        }

        playlist.videos.push(videoId);
        await playlist.save();

        return res.status(200).json({
            success: true,
            message: "Video added to playlist"
        })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }

}

const removeVideoFromPlaylist = async (req, res) => {
    try {
        const { playlistId, videoId } = req.params

        const playlist = await PlayList.findById(playlistId)

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.owner !== req.user._id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        playlist.videos = playlist.videos.filter(
            (v) => v.toString() !== videoId
        )

        await playlist.save();

        return res.status(200).json({
            success: true,
            message: "Video removed from playlist"
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const deletePlaylist = async (req, res) => {
    try {
        const { playlistId } = req.params;

        const playlist = await PlayList.findById(playlistId);

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.owner !== req.user._id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await playlist.deleteOne();

        return res
        .status(200)
        .json({
            success: true,
            message: "Playlist deleted successfully"
        })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const updatePlaylist = async (req, res) => {
    try {
        const { playlistId } = req.params;
        const { name, description } = req.body;

        const playlist = await PlayList.findById(playlistId);

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.owner !== req.user._id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        if (name) playlist.name = name
        if (description) playlist.description = description

        await playlist.save()

        return res
        .status(200)
        .json({
            success: true,
            data: playlist
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}