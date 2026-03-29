import {register,login,logout} from "../controllers/auth.controller.js"
import { verifytJWT } from "../middleware/auth.middleware.js"
import { Router } from "express";

const router = Router();

router.route("/register").post(register);
router.route("/login").post(login);
router.route("/logout").post(verifytJWT, logout)
router.route("/me").get(verifytJWT, (req, res) => {
    res.status(200).json({
        message: "Protected route accessed successfully",
        user: req.user
    });
});

export default router;