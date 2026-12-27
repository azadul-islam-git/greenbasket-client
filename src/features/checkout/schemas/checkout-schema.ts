import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters."),

  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),

  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+8801|8801|01)[3-9]\d{8}$/,
      "Please enter a valid Bangladesh phone number.",
    ),

  city: z.string().trim().min(2, "City must be at least 2 characters."),

  address: z
    .string()
    .trim()
    .min(8, "Please provide a complete delivery address."),

  postalCode: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Postal code must contain 4 digits."),

  notes: z.string().optional(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
