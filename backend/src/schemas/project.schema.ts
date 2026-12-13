import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(120),
  description: z.string().trim().max(2000).nullish().transform((v) => v || null),
});

/** En PUT/PATCH permitimos enviar solo algunos campos, pero al menos uno. */
export const projectUpdateSchema = projectSchema
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: "Envía al menos un campo para actualizar" });

export const addMemberSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email inválido")),
});

export const projectQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
});

export type ProjectQuery = z.infer<typeof projectQuerySchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
