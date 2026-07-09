import express from "express";
import verifyToken from "../middleware/auth.middleware.js";
import { generateMyRoute } from "../controllers/route.controller.js";

const router = express.Router();

// Officer generates their own optimized route on demand.
router.get("/my-route", verifyToken, generateMyRoute);

export default router;
