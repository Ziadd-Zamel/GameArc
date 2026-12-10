import type { ActivityLevel, Prisma } from '@prisma/client';
import { recordActivity } from '../../lib/activity';

/** One line about an order in the activity log, linked to it ("Order #100023 …") */
export function logOrder(
  order: { id: string; number: number },
  action: string,
  message: string,
  level: ActivityLevel = 'INFO',
  details?: Prisma.InputJsonValue,
) {
  recordActivity({
    area: 'ORDER',
    action,
    message,
    level,
    target: { type: 'order', id: order.id, label: `#${order.number}` },
    details,
  });
}
