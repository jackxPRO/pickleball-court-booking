import { z } from "zod";

export const bookingSchema = z.object({
  customerName: z
    .string()
    .min(2, "Please enter your full name")
    .max(120),
  phone: z
    .string()
    .min(7, "Please enter a valid mobile number")
    .max(20)
    .regex(/^[0-9+()\-\s]+$/, "Invalid mobile number"),
  email: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  courtId: z.string().uuid("Please select a court"),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a date"),
  startTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  endTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;
