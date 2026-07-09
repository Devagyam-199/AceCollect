import express from "express";

import {
  getOfficers,
  getOfficerById,
  updateOfficer,
  getOfficerPerformance,
  getOfficerPerformanceById,
} from "../controllers/officer.controller.js";

const router = express.Router();

router.get("/", getOfficers);

router.get("/performance", getOfficerPerformance);

router.get("/performance/:id", getOfficerPerformanceById);

router.get("/:id", getOfficerById);

router.put("/:id", updateOfficer);

export default router;
