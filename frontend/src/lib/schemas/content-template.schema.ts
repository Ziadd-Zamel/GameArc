import { z } from "zod";

// --- Services (server): every action input is validated again on the server ---

const text = (max: number) => z.string().trim().min(1).max(max);

export const listTemplatesSchema = z
  .object({ kind: z.enum(["FAQ", "STEPS"]) })
  .strict();

export const createTemplateSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("FAQ"),
      name: text(100),
      items: z
        .array(
          z
            .object({
              questionEn: text(300),
              questionAr: text(300),
              answerEn: text(3000),
              answerAr: text(3000),
            })
            .strict(),
        )
        .min(1)
        .max(20),
    })
    .strict(),
  z
    .object({
      kind: z.literal("STEPS"),
      name: text(100),
      items: z
        .array(z.object({ textEn: text(500), textAr: text(500) }).strict())
        .min(1)
        .max(15),
    })
    .strict(),
]);

export const templateIdSchema = z.object({ id: z.uuid() }).strict();
