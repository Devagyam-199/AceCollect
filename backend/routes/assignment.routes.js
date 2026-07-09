import express from "express";

import {
  assignCustomer,
  getAssignments,
  getOfficerAssignments,
  updateAssignment,
} from "../controllers/assignment.controller.js";

const router = express.Router();

router.post("/assign", assignCustomer);

router.get("/", getAssignments);

router.get("/officer/:id", getOfficerAssignments);

router.put("/:id", updateAssignment);

export default router;
