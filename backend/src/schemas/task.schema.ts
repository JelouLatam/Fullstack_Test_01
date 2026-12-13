import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES } from "../models/Task";

const dueDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato AAAA-MM-DD")
  .refine((v) => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v), "Fecha inválida");

export const taskCreateSchema = z.object({
  title: z.string().trim().min(2, "El título debe tener al menos 2 caracteres").max(200),
  description: z.string().trim().max(5000).nullish().transform((v) => v || null),
  status: z.enum(TASK_STATUSES).default("pendiente"),
  priority: z.enum(TASK_PRIORITIES).default("media"),
  assigneeId: z.number().int().positive().nullish().transform((v) => v ?? null),
  dueDate: dueDate.nullish().transform((v) => v ?? null),
});

export const taskUpdateSchema = z
  .object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().max(5000).nullable().transform((v) => v || null),
    status: z.enum(TASK_STATUSES),
    priority: z.enum(TASK_PRIORITIES),
    assigneeId: z.number().int().positive().nullable(),
    dueDate: dueDate.nullable(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: "Envía al menos un campo para actualizar" });

export const SORTABLE_FIELDS = ["created_at", "due_date", "priority", "status", "title"] as const;

export const taskQuerySchema = z.object({
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  // "none" = tareas sin asignar
  assigneeId: z.union([z.literal("none"), z.coerce.number().int().positive()]).optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(SORTABLE_FIELDS).default("created_at"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type TaskCreateInput = z.infer<typeof taskCreateSchema>;
export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>;
export type TaskQuery = z.infer<typeof taskQuerySchema>;
