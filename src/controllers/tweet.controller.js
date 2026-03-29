import { Tweet } from "../models/tweet.model.js"

const createTweet = async (req, res) => {
    //TODO: create tweet
    try {

        const content = req.body

        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "tweet content is required"
            })
        }

        const tweet = await Tweet.create({
            content: content,
            owner: req.user._id
        })
        return res.status(201).json({
            success: true,
            data: tweet,
            message: "tweet generate success fully"
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const getUserTweets = async (req, res) => {
    // TODO: get user tweets
    try {
        const { userId } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const skip = (page - 1) * limit;

        const tweets = await Tweet.aggregate([
            {
                $match: {
                    owner: new mongoose.Types.ObjectId(userId)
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
            { $unwind: "$ownerDetails" },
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
        ]);

        return res.status(200).json({
            success: true,
            page: Number(page),
            results: tweets.length,
            data: tweets
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const updateTweet = async (req, res) => {
    //TODO: update tweet
    try {
        const tweetId = req.params

        const content = req.boday


        if (!content || content.trim() === "") {
            return res.status(400).json({
                message: "tweet content is required"
            })
        }

        const tweet = await Tweet.findById(tweetId)

        if (!tweet) {
            return res.status(404).json({
                message: "tweet not found"
            })
        }

        if (!tweet.owner !== req.user._id) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }

        tweet.content = content

        await tweet.save()

        return res
            .status(200)
            .json({
                success: true,
                data: tweet,
                message: "successfully update tweet"
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const deleteTweet = async (req, res) => {

    try {
        const tweetId = req.params

        const tweet = await Tweet.findById(tweetId)

        if (!tweet) {
            return res.status(404).json({
                message: "tweet not found"
            })
        }

        if (!tweet.owner !== req.user._id) {
            return res.status(403).json({
                message: "Not authorized"
            })
        }


        await tweet.deleteOne()

        return res
            .status(200)
            .json({
                success: true,
                message: "tweet deleted successfully"
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

export { createTweet, getUserTweets, updateTweet, deleteTweet }