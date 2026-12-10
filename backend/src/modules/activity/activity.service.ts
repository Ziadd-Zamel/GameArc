import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { paginated, toSkipTake } from '../../utils/pagination';
import type { ListActivityQuery } from './activity.schema';

export async function list(query: ListActivityQuery) {
  const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });
  const where: Prisma.ActivityLogWhereInput = {
    ...(query.area && { area: query.area }),
    ...(query.level && { level: query.level }),
    ...(query.targetId && { targetId: query.targetId }),
    ...(query.byPerson !== undefined && { actorId: query.byPerson ? { not: null } : null }),
    ...(query.search && {
      OR: [
        { message: contains(query.search) },
        { targetLabel: contains(query.search) },
        { actorName: contains(query.search) },
        { action: contains(query.search) },
      ],
    }),
  };
  const [rows, total, warnings, errors] = await Promise.all([
    prisma.activityLog.findMany({ where, orderBy: { createdAt: 'desc' }, ...toSkipTake(query) }),
    prisma.activityLog.count({ where }),
    // Problems of the last day, for the badges on the page
    prisma.activityLog.count({
      where: { level: 'WARNING', createdAt: { gt: new Date(Date.now() - 864e5) } },
    }),
    prisma.activityLog.count({ where: { level: 'ERROR', createdAt: { gt: new Date(Date.now() - 864e5) } } }),
  ]);
  return { ...paginated(rows, total, query), lastDay: { warnings, errors } };
}
