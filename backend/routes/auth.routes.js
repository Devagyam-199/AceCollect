import express from "express";
import {
  login,
  getProfile,
  verifyToken,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/login", login);

router.get("/profile", verifyToken, getProfile);

export default router;
