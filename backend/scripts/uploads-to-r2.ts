/**
 * Moves the images kept on local disk (UPLOAD_DIR) into Cloudflare R2.
 *
 *   npm run uploads:to-r2              upload, then check every image the database uses is in R2
 *   npm run uploads:to-r2 -- --delete  the same, then delete the local copies (only if nothing is missing)
 *
 * Safe to run again: an image already in R2 with the same size is skipped. Stored paths don't change
 * (/uploads/<folder>/<uuid>.<ext> → bucket key <folder>/<uuid>.<ext>), so no database update is needed.
 */
import { readdir, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { env, useR2 } from '../src/config/env';
import { prisma } from '../src/lib/prisma';
import { objectSize, putObject } from '../src/lib/r2';
import {
  UPLOAD_FOLDERS,
  UPLOAD_ROOT,
  UPLOAD_URL_PREFIX,
  objectKey,
} from '../src/modules/uploads/uploads.service';

const NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;
const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** Every image path the database points at */
async function pathsInUse(): Promise<string[]> {
  const [categories, products, regions, packages, groups, slides] = await Promise.all([
    prisma.category.findMany({ select: { imagePath: true } }),
    prisma.product.findMany({ select: { imagePath: true, bannerPath: true, cardImagePath: true } }),
    prisma.productRegion.findMany({ select: { imagePath: true } }),
    prisma.productPackage.findMany({ select: { imagePath: true } }),
    prisma.productPackageGroup.findMany({ select: { imagePath: true } }),
    prisma.homeSlide.findMany({ select: { imagePath: true, mobileImagePath: true } }),
  ]);
  const all = [
    ...categories.map((r) => r.imagePath),
    ...products.flatMap((r) => [r.imagePath, r.bannerPath, r.cardImagePath]),
    ...regions.map((r) => r.imagePath),
    ...packages.map((r) => r.imagePath),
    ...groups.map((r) => r.imagePath),
    ...slides.flatMap((r) => [r.imagePath, r.mobileImagePath]),
  ];
  return [
    ...new Set(
      all.filter((p): p is string => typeof p === 'string' && p.startsWith(`${UPLOAD_URL_PREFIX}/`)),
    ),
  ];
}

async function main() {
  if (!useR2) throw new Error('Set the R2_* values in .env first');
  // Disk images' stored paths name the bucket root, where production's images live: never write there from an
  // environment that has its own folder
  if (env.R2_KEY_PREFIX)
    throw new Error('Run this without R2_KEY_PREFIX: disk images belong at the bucket root');
  const deleteLocal = process.argv.includes('--delete');

  // 1. Upload what's on disk
  const local: { key: string; file: string; size: number }[] = [];
  for (const folder of UPLOAD_FOLDERS) {
    const dir = path.join(UPLOAD_ROOT, folder);
    const names = await readdir(dir).catch(() => [] as string[]);
    for (const name of names) {
      if (!NAME.test(name)) continue;
      const file = path.join(dir, name);
      local.push({
        key: objectKey(`${UPLOAD_URL_PREFIX}/${folder}/${name}`),
        file,
        size: (await stat(file)).size,
      });
    }
  }
  let uploaded = 0;
  let skipped = 0;
  for (const item of local) {
    const inR2 = await objectSize(item.key);
    if (inR2 === item.size) {
      skipped++;
      continue;
    }
    if (inR2 !== null)
      throw new Error(`${item.key} is already in R2 with a different size: check it by hand`);
    await putObject(item.key, await readFile(item.file), TYPES[path.extname(item.key).slice(1)]!);
    uploaded++;
    console.log(`uploaded ${item.key}`);
  }
  console.log(`Local images: ${local.length} (uploaded ${uploaded}, already in R2 ${skipped})`);

  // 2. Every image the database uses must be in R2
  const used = await pathsInUse();
  const missing: string[] = [];
  for (const p of used) if ((await objectSize(objectKey(p))) === null) missing.push(p);
  console.log(`Images the database uses: ${used.length}, missing from R2: ${missing.length}`);
  for (const p of missing) console.log(`  missing ${p}`);

  // 3. Remove the local copies, only when nothing is missing
  if (!deleteLocal) {
    console.log('Local files kept. Run again with --delete to remove them.');
    return;
  }
  if (missing.length > 0) {
    console.log('Local files kept: some images are missing from R2.');
    process.exitCode = 1;
    return;
  }
  for (const item of local) await rm(item.file);
  for (const folder of UPLOAD_FOLDERS)
    await rm(path.join(UPLOAD_ROOT, folder), { recursive: true, force: true });
  console.log(`Deleted ${local.length} local files.`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
