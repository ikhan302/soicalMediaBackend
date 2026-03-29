import { Router } from "express";
import{
    getVideoComments,
    addComment,
    updateComment,
    deleteComment
} from "../controllers/comment.controller.js"
import { verifytJWT } from "../middleware/auth.middleware.js";
const router = Router()

router.route("/getComment/:videoId").get(getVideoComments)
router.route("/addComment/:videoId").post(verifytJWT,addComment)
router.route("/updateComment/:commentId").patch(verifytJWT,updateComment)
router.route("/deleteComment/:commenId").delete(verifytJWT,deleteComment)

export default router