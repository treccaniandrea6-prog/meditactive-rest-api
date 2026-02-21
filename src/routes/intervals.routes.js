// src/routes/intervals.routes.js
import { Router } from "express";
import {
  createInterval,
  listIntervals,
  getIntervalById,
  updateInterval,
  deleteInterval,
} from "../controllers/intervals.controller.js";

import {
  addObjectiveToInterval,
  removeObjectiveFromInterval,
} from "../controllers/intervalObjectives.controller.js";

const router = Router();

router.get("/", listIntervals);
router.get("/:id", getIntervalById);
router.post("/", createInterval);
router.patch("/:id", updateInterval);
router.delete("/:id", deleteInterval);

// Association interval <-> objective
router.post("/:intervalId/objectives/:objectiveId", addObjectiveToInterval);
router.delete("/:intervalId/objectives/:objectiveId", removeObjectiveFromInterval);

export default router;