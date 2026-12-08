import { z } from "zod";

// --- Server action inputs (order actions in the dashboard) ---

export const orderIdSchema = z.object({ id: z.uuid() });

export const markPaidSchema = z.object({
  id: z.uuid(),
  paymentMethod: z.string().trim().min(1).max(50),
  paymentRef: z.string().trim().max(255).optional(),
});

export const orderReasonSchema = z.object({
  id: z.uuid(),
  reason: z.string().trim().max(500).optional(),
});

export const orderNoteSchema = z.object({
  id: z.uuid(),
  note: z.string().trim().max(1000),
});

export const attemptIdSchema = z.object({ id: z.uuid(), attemptId: z.uuid() });

const fieldValues = z.partialRecord(
  z.enum(["PLAYER_ID", "SERVER_ID", "USERNAME", "EMAIL", "PHONE"]),
  z.string().trim().max(254),
);

/** Staff ordering from the store preview: for their own account, in the zone they picked */
export const adminPlaceOrderSchema = z.object({
  packageId: z.uuid(),
  zoneId: z.uuid(),
  fields: fieldValues,
});

export const verifyPlayerSchema = z.object({
  packageId: z.uuid(),
  fields: fieldValues,
});
