import mongoose, { Schema } from "mongoose";

const playListSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
    videos: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Video"
    }],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    }
},{timestamps:true})

export const PlayList = mongoose.model("PlayList", playListSchema)