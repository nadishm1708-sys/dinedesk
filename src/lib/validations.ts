import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().min(7).max(24).optional().or(z.literal("")),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(72),
});

export const reservationSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().min(7).max(24),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  durationMinutes: z.number().int().min(60).max(180).default(90),
  guests: z.number().int().min(1).max(12),
  specialRequests: z.string().trim().max(500).optional(),
  tableId: z.string().cuid(),
});

export const checkoutSchema = z.object({
  items: z.array(z.object({
    menuItemId: z.string().cuid(),
    quantity: z.number().int().min(1).max(20),
  })).min(1).max(50),
  specialInstructions: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["CASH", "TEST_CARD"]).default("CASH"),
});
