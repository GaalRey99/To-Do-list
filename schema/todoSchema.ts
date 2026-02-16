import { z } from "zod";

export const todoSchema = z.object({
  title: z
    .string()
    .min(1, "El título es obligatorio")
    .min(3, "El título debe tener al menos 3 caracteres"),
});

export type TodoForm = z.infer<typeof todoSchema>;

