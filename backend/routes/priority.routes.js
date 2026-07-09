import express from "express";

import {
  generatePriority,
  getHighPriorityCustomers,
} from "../controllers/priority.controller.js";

const router = express.Router();

router.post("/generate", generatePriority);

router.get("/high", getHighPriorityCustomers);

export default router;
