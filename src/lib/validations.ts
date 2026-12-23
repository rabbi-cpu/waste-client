import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9()\-\s]{7,25}$/;

const emailField = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(254, "Email address is too long.")
  .regex(EMAIL_REGEX, "Enter a valid email address.");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required."),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name cannot exceed 100 characters."),
  email: emailField,
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required.")
    .max(25, "Phone number is too long.")
    .regex(
      PHONE_REGEX,
      "Enter a valid phone number using digits, spaces, +, -, or parentheses.",
    )
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    }, "Phone number must contain 7 to 15 digits."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password cannot exceed 128 characters."),
});

export type RegisterValues = z.infer<typeof registerSchema>;
