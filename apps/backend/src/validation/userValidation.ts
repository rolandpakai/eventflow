import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "../defaults";

export const signupSchema = z.object({
  username: z.string()
    .trim()
    .min(3, "Username must be at least 3 characters long")
    .max(30, "Username must be no more than 30 characters long")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  
  email: z.string()
    .trim()
    .email("Please enter a valid email address")
    .toLowerCase(),
  
  password: z.string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`)
    .max(100, "Password is too long"),
  
  companyName: z.string()
    .min(2, "Company name must be at least 2 characters long")
    .max(100, "Company name must be no more than 100 characters long")
    .trim(),
  
  img: z.url()
    .refine(url => !url.startsWith("javascript:") && !url.startsWith("data:"), "Invalid URL scheme")
    .optional()
    .or(z.literal(""))
    .transform(val => val === "" ? undefined : val),
});

export const loginSchema = z.object({
  username: z.string()
    .trim()
    .min(1, "Username or email is required"),
  
  password: z.string()
    .min(1, "Password is required"),
});

export const updateUserSchema = z.object({
  id: z.string().min(1, "User ID is required"),
  
  username: z.string()
    .trim()
    .min(3, "Username must be at least 3 characters long")
    .max(30, "Username must be no more than 30 characters long")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
    .optional(),
  
  email: z.string()
    .trim()
    .email("Please enter a valid email address")
    .toLowerCase()
    .optional(),
  
  password: z.string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`)
    .max(100, "Password is too long")
    .optional(),
  
  companyName: z.string()
    .min(2, "Company name must be at least 2 characters long")
    .max(100, "Company name must be no more than 100 characters long")
    .trim()
    .optional(),
  
  img: z.url()
    .refine(url => !url.startsWith("javascript:") && !url.startsWith("data:"), "Invalid URL scheme")
    .optional()
    .or(z.literal(""))
    .transform(val => val === "" ? undefined : val),
  
  isVIP: z.boolean().optional(),
});

export type SignupRequest = z.infer<typeof signupSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type UpdateUserRequest = z.infer<typeof updateUserSchema>;
