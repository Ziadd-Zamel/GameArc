import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

/**
 * What every request schema does with an empty body or query: the defaults it fills in, or which fields it
 * reports as missing. Recorded in a snapshot, so a Zod upgrade (or any change) that silently starts filling
 * in defaults, for example on a PATCH body built with .partial(), fails here instead of overwriting data.
 *
 * Each schema is checked twice: as exported, and as its plain object (without refinements such as
 * "send at least one field"), which is where defaults would leak into partial update bodies.
 */
type Schema = {
  safeParse: (v: unknown) => {
    success: boolean;
    data?: unknown;
    error?: { issues: { path: PropertyKey[] }[] };
  };
};

const isSchema = (v: unknown): v is Schema =>
  typeof v === 'object' && v !== null && typeof (v as Schema).safeParse === 'function';

/** The object inside refinements and effects (works for Zod 3 and Zod 4) */
function objectOf(s: unknown): Schema | null {
  let cur = s as
    { shape?: unknown; _def?: { schema?: unknown; innerType?: unknown; in?: unknown } } | undefined;
  for (let i = 0; cur && i < 10; i++) {
    if (cur.shape) return cur as unknown as Schema;
    cur = (cur._def?.schema ?? cur._def?.innerType ?? cur._def?.in) as typeof cur;
  }
  return null;
}

function outcome(s: Schema, input: unknown) {
  const r = s.safeParse(input);
  if (r.success) return { ok: true, data: r.data };
  const missing = [...new Set(r.error!.issues.map((i) => i.path.join('.') || '(root)'))].sort();
  return { ok: false, missing };
}

const SRC = path.join(__dirname, '..', 'src');
const files = [
  ...readdirSync(path.join(SRC, 'modules'), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.schema.ts'))
    .map((f) => path.join('modules', f)),
  path.join('utils', 'pagination.ts'),
].sort();

describe.each(files.map((f) => [f.replaceAll('\\', '/')]))('%s', (file) => {
  it('empty input: same defaults and missing fields as recorded', async () => {
    const mod = (await import(path.join(SRC, file))) as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const [name, value] of Object.entries(mod).sort(([a], [b]) => a.localeCompare(b))) {
      if (!isSchema(value)) continue;
      const inner = objectOf(value) as (Schema & { shape: z.ZodRawShape }) | null;
      // Refined: wrapped in effects (Zod 3) or carrying checks on the object itself (Zod 4)
      const refined =
        inner !== null &&
        (inner !== value ||
          ((value as { _zod?: { def?: { checks?: unknown[] } } })._zod?.def?.checks?.length ?? 0) > 0);
      result[name] = {
        asExported: outcome(value, {}),
        ...(refined ? { plainObject: outcome(z.object(inner.shape), {}) } : {}),
      };
    }
    expect(Object.keys(result).length).toBeGreaterThan(0);
    expect(result).toMatchSnapshot();
  });
});
