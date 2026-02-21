import { Router } from "express";
import {
  createUser,
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/users.controller.js";

const router = Router();

// REST users
router.post("/", createUser);     // POST /users
router.get("/", listUsers);       // GET  /users
router.get("/:id", getUserById);  // GET  /users/:id
router.put("/:id", updateUser);   // PUT  /users/:id
router.delete("/:id", deleteUser);// DELETE /users/:id

export default router;