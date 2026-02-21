// src/validators/intervals.schema.js
import { z } from "zod";

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

export const createIntervalSchema = z
  .object({
    userId: z.number().int().positive(),
    startDate: dateString,
    endDate: dateString,
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "endDate must be >= startDate",
    path: ["endDate"],
  });

export const updateIntervalSchema = z
  .object({
    userId: z.number().int().positive().optional(),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) return data.endDate >= data.startDate;
      return true;
    },
    { message: "endDate must be >= startDate", path: ["endDate"] }
  );

export const listIntervalsQuerySchema = z.object({
  startDate: dateString.optional(),
  endDate: dateString.optional(),
  objectiveIds: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return [];
      return val
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => Number(x))
        .filter((n) => Number.isInteger(n) && n > 0);
    }),
});