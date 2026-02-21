import { Router } from "express";
import { env } from "../config/env.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({
    status: "ok",
    name: "MeditActive REST API",
    env: env.NODE_ENV,
  });
});

export default router;