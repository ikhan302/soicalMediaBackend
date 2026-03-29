import { Router } from "express";
import { toggleSubscription, getSubscribedChannels,getUserChannelSubscribers } from "../controllers/subscription.controller.js";
import { verifytJWT } from "../middleware/auth.middleware.js";

const router = Router()

router.route("/toggleSub/:channelId").post(verifytJWT,toggleSubscription)
router.route("/channelSubscribers/:channel:id").get(verifytJWT,getUserChannelSubscribers)
router.route("/SubscribedChannels/:subscriberId").get(verifytJWT,getSubscribedChannels)

export default router