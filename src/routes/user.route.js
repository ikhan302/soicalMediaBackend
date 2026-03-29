import { Router } from "express";
import { verifytJWT } from "../middleware/auth.middleware.js";
import { changePassword, getCurrentUser, getUserChannelProfile, getWatchHistory, updateDetails, uploadAvatar, uploadCoverImage } from "../controllers/user.controller.js";
import { upload } from "../middleware/upload.middleware.js";

const router = Router()

router.route("/current-user").get(verifytJWT,getCurrentUser)
router.route("/changePassword").post(verifytJWT,changePassword)
router.route("/updateDetails").patch(verifytJWT,updateDetails)
router.route("/upload-image").patch(verifytJWT,upload.single("avatar"),uploadAvatar)
router.route("/upload-coverImage").patch(verifytJWT,upload.single("coverImage"),uploadCoverImage)
router.route("/channelProfile/:username").get(verifytJWT,getUserChannelProfile)
router.route("/history").get(verifytJWT,getWatchHistory)

export default router