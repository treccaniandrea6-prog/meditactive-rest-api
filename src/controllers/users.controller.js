import { z } from "zod";
import { query } from "../db/query.js";
import { userCreateSchema, userUpdateSchema } from "../validators/users.schema.js";

function toUserResponse(row) {
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * POST /users
 */
export async function createUser(req, res, next) {
  try {
    const data = userCreateSchema.parse(req.body);

    const sql =
      "INSERT INTO users (email, first_name, last_name) VALUES (?, ?, ?)";
    const params = [data.email, data.firstName, data.lastName];

    const result = await query(sql, params);

    const created = await query("SELECT * FROM users WHERE id = ?", [
      result.insertId,
    ]);

    return res.status(201).json(toUserResponse(created[0]));
  } catch (err) {
    // Zod validation error
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Validation failed",
        details: err.issues,
      });
    }

    // MySQL duplicate email error
    if (err && err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Conflict",
        message: "Email already exists",
      });
    }

    next(err);
  }
}

/**
 * GET /users
 */
export async function listUsers(req, res, next) {
  try {
    const rows = await query("SELECT * FROM users ORDER BY id DESC");
    return res.json(rows.map(toUserResponse));
  } catch (err) {
    next(err);
  }
}

/**
 * GET /users/:id
 */
export async function getUserById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Invalid user id",
      });
    }

    const rows = await query("SELECT * FROM users WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({
        error: "Not Found",
        message: "User not found",
      });
    }

    return res.json(toUserResponse(rows[0]));
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /users/:id
 */
export async function updateUser(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Invalid user id",
      });
    }

    const data = userUpdateSchema.parse(req.body);

    // ensure user exists
    const existing = await query("SELECT * FROM users WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        error: "Not Found",
        message: "User not found",
      });
    }

    const sql =
      "UPDATE users SET email = ?, first_name = ?, last_name = ? WHERE id = ?";
    const params = [data.email, data.firstName, data.lastName, id];

    await query(sql, params);

    const updated = await query("SELECT * FROM users WHERE id = ?", [id]);
    return res.json(toUserResponse(updated[0]));
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Validation failed",
        details: err.issues,
      });
    }

    if (err && err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Conflict",
        message: "Email already exists",
      });
    }

    next(err);
  }
}

/**
 * DELETE /users/:id
 */
export async function deleteUser(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Invalid user id",
      });
    }

    const existing = await query("SELECT id FROM users WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        error: "Not Found",
        message: "User not found",
      });
    }

    await query("DELETE FROM users WHERE id = ?", [id]);

    // 204 No Content is perfect for successful delete
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}