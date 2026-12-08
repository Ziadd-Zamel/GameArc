import { z } from 'zod';

export const templateKind = z.enum(['FAQ', 'STEPS']);

const text = (max: number) => z.string().trim().min(1).max(max);

/** The same items a product's FAQ and steps take */
export const faqItems = z
  .array(
    z
      .object({ questionEn: text(300), questionAr: text(300), answerEn: text(3000), answerAr: text(3000) })
      .strict(),
  )
  .min(1)
  .max(20);

export const stepItems = z
  .array(z.object({ textEn: text(500), textAr: text(500) }).strict())
  .min(1)
  .max(15);

export const listTemplatesQuery = z.object({ kind: templateKind.optional() });

export const createTemplateBody = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('FAQ'), name: text(100), items: faqItems }).strict(),
  z.object({ kind: z.literal('STEPS'), name: text(100), items: stepItems }).strict(),
]);

export type ListTemplatesQuery = z.infer<typeof listTemplatesQuery>;
export type CreateTemplateBody = z.infer<typeof createTemplateBody>;
