// validators/authSchemas.js
import { z } from "zod";

export const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(
    /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/,
    "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character"
  );

export const email = z.string().email("A valid email is required");

export const registerSchema = z
  .object({
    name: z.string().min(6, "Name is required"),
    email,
    password,
    confirmPassword: password,
    phone: z
      .string()
      .optional()
      .refine((v) => !v || v.trim().length == 10, {
        message: "Phone (if provided) must be at least 10 characters",
      }),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(8, "Password must be at least 8 characters"),
});
