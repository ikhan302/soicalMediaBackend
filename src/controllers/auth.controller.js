import { User } from "../models/user.model.js"
import { generateRefreshToke, generateAccessToke } from "../utils/token.js"

const register = async (req, res) => {
    try {
        const { username, email, fullName, password } = req.body
        console.log("Body:", req.body)
        if (!username || !email || !fullName || !password) {
            return res
                .status(400)
                .json({
                    message: "All feilds are required!"
                })
        }

        const userExit = await User.findOne({
            $or: [{ email }, { username }]
        })

        if (userExit) {
            return res
                .status(409)
                .json({
                    message: "User already exit"
                })
        }

        const user = await User.create({
            username,
            email,
            fullName,
            password,
            coverImage:"",
            avatar:"",
        })

        const isUserCreate = await User.findById(user._id).select('-password')

        if (!isUserCreate) {
            return res
                .status(500)
                .json({
                    message: "Fail to register user!!"
                })
        }

        return res
        .status(200)
        .json({
            message:"register successfully"
        })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const login = async (req, res) => {
    try {
        const { username, email, password } = req.body

        if (!email && !username) {
            return res
                .status(400)
                .json({
                    message: "username or email is required"
                })
        }

        if (!password) {
            return res
                .status(400)
                .json({
                    message: "password is requiredrequired"
                })
        }

        const user = await User.findOne({
            $or: [{ email }, { username }]
        })

        if (!user) {
            return res
                .status(404)
                .json({
                    message: "user does not exit"
                })
        }

        const isPasswordValid = await user.matchPassword(password)

        if (!isPasswordValid) {
            return res
                .status(401)
                .json({
                    message: "invaild password"
                })
        }

        const accessToken = generateAccessToke(user._id)
        const refreshToken = generateRefreshToke(user._id)

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        const options = {
            httpOnly: true,
            secure: true
        }

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json({
                message: "login sucessfully!!",
                accessToken
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

const logout = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            $unset: { refreshToken: 1 }
        });

        return res
            .status(200)
            .clearCookie("accessToken")
            .clearCookie("refreshToken")
            .json({
                message: "Logged out successfully"
            })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}

export{register,login,logout}