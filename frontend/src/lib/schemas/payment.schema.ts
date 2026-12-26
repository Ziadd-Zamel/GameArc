import { z } from "zod";

export const checkPaymentSchema = z.object({ id: z.uuid() }).strict();
export const testJust2PaySchema = z.object({}).strict();
