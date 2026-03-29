import { User } from "../models/user.model.js"
import jwt from "jsonwebtoken"

export const verifytJWT = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")

        if (!token) {
            return res
                .status(401)
                .json({
                    message: "Unauthorized Request"
                })
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken")

        if (!user) {
            return res
                .status(401)
                .json({
                    message: "Invaild Access Token"
                })
        }

        req.user = user
        next()
    } catch (error) {
        return res
            .status(401)
            .json({
                message: "Invaild Access",
                error: error.message
            })
    }
}