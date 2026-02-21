// src/controllers/intervalObjectives.controller.js
import { query } from "../db/query.js";

function badRequest(res, message) {
  return res.status(400).json({ error: "Bad Request", message });
}

function notFound(res, message) {
  return res.status(404).json({ error: "Not Found", message });
}

export async function addObjectiveToInterval(req, res, next) {
  try {
    const intervalId = Number(req.params.intervalId);
    const objectiveId = Number(req.params.objectiveId);

    if (!Number.isInteger(intervalId) || intervalId <= 0) {
      return badRequest(res, "Invalid intervalId");
    }
    if (!Number.isInteger(objectiveId) || objectiveId <= 0) {
      return badRequest(res, "Invalid objectiveId");
    }

    const intervalRows = await query(`SELECT id FROM intervals WHERE id = ?`, [
      intervalId,
    ]);
    if (intervalRows.length === 0) return notFound(res, "Interval not found");

    const objRows = await query(`SELECT id FROM objectives WHERE id = ?`, [
      objectiveId,
    ]);
    if (objRows.length === 0) return notFound(res, "Objective not found");

    try {
      await query(
        `INSERT INTO interval_objectives (interval_id, objective_id)
         VALUES (?, ?)`,
        [intervalId, objectiveId]
      );
    } catch (err) {
      // PK(interval_id, objective_id) => duplicato
      if (err && err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          error: "Conflict",
          message: "Association already exists",
        });
      }
      throw err;
    }

    return res.status(201).json({
      intervalId,
      objectiveId,
      message: "Objective linked to interval",
    });
  } catch (err) {
    next(err);
  }
}

export async function removeObjectiveFromInterval(req, res, next) {
  try {
    const intervalId = Number(req.params.intervalId);
    const objectiveId = Number(req.params.objectiveId);

    if (!Number.isInteger(intervalId) || intervalId <= 0) {
      return badRequest(res, "Invalid intervalId");
    }
    if (!Number.isInteger(objectiveId) || objectiveId <= 0) {
      return badRequest(res, "Invalid objectiveId");
    }

    const result = await query(
      `DELETE FROM interval_objectives
       WHERE interval_id = ? AND objective_id = ?`,
      [intervalId, objectiveId]
    );

    if (result.affectedRows === 0) {
      return notFound(res, "Association not found");
    }

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}