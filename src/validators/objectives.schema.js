import { z } from "zod";

export const createObjectiveSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional().nullable(),
});

export const updateObjectiveSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional().nullable(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required",
});