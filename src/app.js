import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
const app = express()
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))

app.use(express.json({
    limit: "16kb"
}))

app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}))

app.use(express.static("public"))

app.use(cookieParser());

import userAuth from "./routes/auth.route.js"
import userRouter from "./routes/user.route.js"
import subscriptionRouter from "./routes/subscription.route.js"
import commentRouter from "./routes/comment.route.js"
app.use("/api/comment",commentRouter)
app.use("/api/subscription",subscriptionRouter)
app.use("/api/user",userRouter)
app.use("/api/auth",userAuth)
export {app}