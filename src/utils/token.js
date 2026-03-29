import jwt from "jsonwebtoken"
const generateRefreshToke = (userId) => {
    return jwt.sign({
        _id: userId
    },
        process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY
    }
    )
}

const generateAccessToke = (userId) => {
    return jwt.sign({
        _id: userId
    },
        process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY
    }
    )
}

export {generateAccessToke,generateRefreshToke}