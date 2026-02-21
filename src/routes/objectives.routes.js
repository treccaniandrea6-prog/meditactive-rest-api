import { Router } from "express";
import {
  createObjective,
  listObjectives,
  getObjectiveById,
  updateObjective,
  deleteObjective,
} from "../controllers/objectives.controller.js";

const router = Router();

router.post("/", createObjective);
router.get("/", listObjectives);
router.get("/:id", getObjectiveById);
router.patch("/:id", updateObjective);
router.delete("/:id", deleteObjective);

export default router;