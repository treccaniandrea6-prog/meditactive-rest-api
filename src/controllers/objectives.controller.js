// src/controllers/objectives.controller.js
import { z } from "zod";
import { query } from "../db/query.js";
import {
  createObjectiveSchema,
  updateObjectiveSchema,
} from "../validators/objectives.schema.js";

function badRequest(res, message, details = undefined) {
  return res.status(400).json({ error: "Bad Request", message, details });
}

function notFound(res, message) {
  return res.status(404).json({ error: "Not Found", message });
}

export async function createObjective(req, res, next) {
  try {
    const parsed = createObjectiveSchema.safeParse(req.body);
    if (!parsed.success) {
      return badRequest(res, "Validation failed", parsed.error.flatten());
    }

    const payload = parsed.data;

    const result = await query(
      `INSERT INTO objectives (title, description) VALUES (?, ?)`,
      [payload.title, payload.description ?? null]
    );

    const rows = await query(
      `SELECT id, title, description,
              created_at AS createdAt, updated_at AS updatedAt
       FROM objectives
       WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function listObjectives(req, res, next) {
  try {
    const rows = await query(
      `SELECT id, title, description,
              created_at AS createdAt, updated_at AS updatedAt
       FROM objectives
       ORDER BY id DESC`
    );
    return res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function getObjectiveById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return badRequest(res, "Invalid objective id");
    }

    const rows = await query(
      `SELECT id, title, description,
              created_at AS createdAt, updated_at AS updatedAt
       FROM objectives
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) return notFound(res, "Objective not found");
    return res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateObjective(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return badRequest(res, "Invalid objective id");
    }

    const parsed = updateObjectiveSchema.safeParse(req.body);
    if (!parsed.success) {
      return badRequest(res, "Validation failed", parsed.error.flatten());
    }

    const payload = parsed.data;

    const fields = [];
    const params = [];

    if (payload.title !== undefined) {
      fields.push("title = ?");
      params.push(payload.title);
    }
    if (payload.description !== undefined) {
      fields.push("description = ?");
      params.push(payload.description ?? null);
    }

    if (fields.length === 0) {
      return badRequest(res, "No fields provided to update");
    }

    params.push(id);

    const result = await query(
      `UPDATE objectives SET ${fields.join(", ")} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) return notFound(res, "Objective not found");

    const rows = await query(
      `SELECT id, title, description,
              created_at AS createdAt, updated_at AS updatedAt
       FROM objectives
       WHERE id = ?`,
      [id]
    );

    return res.json(rows[0]);
  } catch (err) {
    // se usi zod.parse da qualche parte in schema, questo evita crash silenziosi
    if (err instanceof z.ZodError) {
      return badRequest(res, "Validation failed", err.flatten());
    }
    next(err);
  }
}

export async function deleteObjective(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return badRequest(res, "Invalid objective id");
    }

    const result = await query(`DELETE FROM objectives WHERE id = ?`, [id]);
    if (result.affectedRows === 0) return notFound(res, "Objective not found");

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}