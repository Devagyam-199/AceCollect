import express from "express";

import {
  getCustomerInsight,
  getAISummary,
} from "../controllers/ai.controller.js";

const router = express.Router();

router.post("/customer-insight/:id", getCustomerInsight);

router.get("/summary", getAISummary);

export default router;
