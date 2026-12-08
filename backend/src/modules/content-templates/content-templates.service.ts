import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import type { CreateTemplateBody, ListTemplatesQuery } from './content-templates.schema';

const select = {
  id: true,
  kind: true,
  name: true,
  items: true,
  updatedAt: true,
} satisfies Prisma.ContentTemplateSelect;

export async function list(query: ListTemplatesQuery) {
  return prisma.contentTemplate.findMany({
    where: query.kind ? { kind: query.kind } : {},
    orderBy: { name: 'asc' },
    select,
  });
}

export async function create(data: CreateTemplateBody) {
  try {
    return await prisma.contentTemplate.create({ data, select });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw ApiError.conflict(`A template named "${data.name}" already exists`);
    }
    throw error;
  }
}

export async function remove(id: string) {
  const { count } = await prisma.contentTemplate.deleteMany({ where: { id } });
  if (!count) throw ApiError.notFound('Template not found');
}
