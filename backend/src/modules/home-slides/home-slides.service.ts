import type { HomeSlide } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { removeUpload, uploadUrl } from '../uploads/uploads.service';
import type { CreateSlideBody, UpdateSlideBody } from './home-slides.schema';

/** The banner slides on the store's home page, managed from the dashboard */

export function view(s: HomeSlide) {
  return { ...s, imageUrl: uploadUrl(s.imagePath), mobileImageUrl: uploadUrl(s.mobileImagePath) };
}

const order = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

export async function list() {
  return (await prisma.homeSlide.findMany({ orderBy: order })).map(view);
}

/** What the store shows: the slides that are on, in order */
export async function listActive() {
  return (await prisma.homeSlide.findMany({ where: { isActive: true }, orderBy: order })).map(view);
}

async function slideOrThrow(id: string) {
  const slide = await prisma.homeSlide.findUnique({ where: { id } });
  if (!slide) throw ApiError.notFound('Slide not found');
  return slide;
}

export async function create(data: CreateSlideBody) {
  const last = await prisma.homeSlide.aggregate({ _max: { sortOrder: true } });
  return view(
    await prisma.homeSlide.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 } }),
  );
}

export async function update(id: string, data: UpdateSlideBody) {
  const current = await slideOrThrow(id);
  const slide = await prisma.homeSlide.update({ where: { id }, data });
  // A replaced picture is not used anywhere else
  if (data.imagePath !== undefined && data.imagePath !== current.imagePath) {
    await removeUpload(current.imagePath, 'slides');
  }
  if (data.mobileImagePath !== undefined && data.mobileImagePath !== current.mobileImagePath) {
    await removeUpload(current.mobileImagePath, 'slides');
  }
  return view(slide);
}

export async function remove(id: string) {
  const slide = await slideOrThrow(id);
  await prisma.homeSlide.delete({ where: { id } });
  await removeUpload(slide.imagePath, 'slides');
  await removeUpload(slide.mobileImagePath, 'slides');
}

export async function sort(ids: string[]) {
  await prisma.$transaction(
    ids.map((id, i) => prisma.homeSlide.updateMany({ where: { id }, data: { sortOrder: i } })),
  );
  return list();
}
