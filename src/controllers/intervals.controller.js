// src/controllers/intervals.controller.js
import query from "../db/query.js";
import {
  createIntervalSchema,
  updateIntervalSchema,
  listIntervalsQuerySchema,
} from "../validators/intervals.schema.js";

function badRequest(res, message, details = undefined) {
  return res.status(400).json({ error: "Bad Request", message, details });
}

function notFound(res, message) {
  return res.status(404).json({ error: "Not Found", message });
}

// Converts a MySQL DATE (returned as Date object or string) into YYYY-MM-DD
// IMPORTANT: use LOCAL date parts to avoid timezone shifting (off-by-one day)
function toDateOnly(value) {
  if (!value) return value;

  // If mysql2 returns a Date object:
  if (value instanceof Date) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // If it is already "YYYY-MM-DD"
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  // Fallback: try to parse and convert using LOCAL parts
  const dt = new Date(value);
  if (!Number.isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  return value;
}

function toIntervalResponse(r) {
  return {
    id: r.id,
    userId: r.user_id,
    startDate: toDateOnly(r.start_date),
    endDate: toDateOnly(r.end_date),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function createInterval(req, res, next) {
  try {
    const parsed = createIntervalSchema.safeParse(req.body);
    if (!parsed.success) {
      return badRequest(res, "Validation error", parsed.error.flatten());
    }

    const { userId, startDate, endDate } = parsed.data;

    const users = await query("SELECT id FROM users WHERE id = :id", { id: userId });
    if (users.length === 0) return notFound(res, `User ${userId} not found`);

    const result = await query(
      `INSERT INTO intervals (user_id, start_date, end_date)
       VALUES (:userId, :startDate, :endDate)`,
      { userId, startDate, endDate }
    );

    const insertedId = result.insertId ?? result?.[0]?.insertId;

    const rows = await query(
      `SELECT id, user_id, start_date, end_date, created_at, updated_at
       FROM intervals
       WHERE id = :id`,
      { id: insertedId }
    );

    return res.status(201).json(toIntervalResponse(rows[0]));
  } catch (err) {
    next(err);
  }
}

export async function listIntervals(req, res, next) {
  try {
    const parsed = listIntervalsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return badRequest(res, "Validation error", parsed.error.flatten());
    }

    const { startDate, endDate, objectiveIds } = parsed.data;

    const where = [];
    const params = {};

    if (startDate) {
      where.push("i.start_date >= :startDate");
      params.startDate = startDate;
    }
    if (endDate) {
      where.push("i.end_date <= :endDate");
      params.endDate = endDate;
    }

    // Filter intervals that include ANY of the given objectiveIds
    let join = "";
    if (objectiveIds && objectiveIds.length > 0) {
      join = "JOIN interval_objectives io ON io.interval_id = i.id";
      where.push(
        `io.objective_id IN (${objectiveIds.map((_, idx) => `:oid${idx}`).join(", ")})`
      );
      objectiveIds.forEach((id, idx) => {
        params[`oid${idx}`] = id;
      });
    }

    const sql = `
      SELECT DISTINCT i.id, i.user_id, i.start_date, i.end_date, i.created_at, i.updated_at
      FROM intervals i
      ${join}
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY i.start_date ASC, i.id ASC
    `;

    const rows = await query(sql, params);
    return res.status(200).json(rows.map(toIntervalResponse));
  } catch (err) {
    next(err);
  }
}

export async function getIntervalById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return badRequest(res, "Invalid interval id");

    const rows = await query(
      `SELECT id, user_id, start_date, end_date, created_at, updated_at
       FROM intervals
       WHERE id = :id`,
      { id }
    );

    if (rows.length === 0) return notFound(res, `Interval ${id} not found`);
    return res.status(200).json(toIntervalResponse(rows[0]));
  } catch (err) {
    next(err);
  }
}

export async function updateInterval(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return badRequest(res, "Invalid interval id");

    const parsed = updateIntervalSchema.safeParse(req.body);
    if (!parsed.success) {
      return badRequest(res, "Validation error", parsed.error.flatten());
    }

    const existing = await query(
      `SELECT id, user_id, start_date, end_date FROM intervals WHERE id = :id`,
      { id }
    );
    if (existing.length === 0) return notFound(res, `Interval ${id} not found`);

    const current = existing[0];

    const nextUserId = parsed.data.userId ?? current.user_id;
    const nextStart = parsed.data.startDate ?? toDateOnly(current.start_date);
    const nextEnd = parsed.data.endDate ?? toDateOnly(current.end_date);

    if (nextEnd < nextStart) return badRequest(res, "endDate must be >= startDate");

    if (nextUserId !== current.user_id) {
      const users = await query("SELECT id FROM users WHERE id = :id", { id: nextUserId });
      if (users.length === 0) return notFound(res, `User ${nextUserId} not found`);
    }

    await query(
      `UPDATE intervals
       SET user_id = :userId, start_date = :startDate, end_date = :endDate
       WHERE id = :id`,
      { id, userId: nextUserId, startDate: nextStart, endDate: nextEnd }
    );

    const rows = await query(
      `SELECT id, user_id, start_date, end_date, created_at, updated_at
       FROM intervals
       WHERE id = :id`,
      { id }
    );

    return res.status(200).json(toIntervalResponse(rows[0]));
  } catch (err) {
    next(err);
  }
}

export async function deleteInterval(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return badRequest(res, "Invalid interval id");

    const existing = await query("SELECT id FROM intervals WHERE id = :id", { id });
    if (existing.length === 0) return notFound(res, `Interval ${id} not found`);

    await query("DELETE FROM intervals WHERE id = :id", { id });
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}