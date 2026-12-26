import type { Role } from '@prisma/client';

/** Every permission in the system. Add new ones here, then grant them to roles below. */
export const PERMISSIONS = [
  'admin:access',
  'users:read',
  'users:write',
  'zones:read',
  'zones:write',
  'providers:read',
  'providers:write',
  'catalog:read',
  'catalog:write',
  'orders:read',
  'orders:write',
  'settings:read',
  'settings:write',
  'activity:read',
  'overview:read',
  'analytics:read',
  'discounts:read',
  'discounts:write',
  'reviews:read',
  'reviews:write',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const rolePermissions: Record<Role, ReadonlySet<Permission>> = {
  USER: new Set<Permission>([]),
  ADMIN: new Set<Permission>([
    'admin:access',
    'users:read',
    'users:write',
    'zones:read',
    'zones:write',
    'providers:read',
    'providers:write',
    'catalog:read',
    'catalog:write',
    'orders:read',
    'orders:write',
    'settings:read',
    'settings:write',
    'activity:read',
    'overview:read',
    'analytics:read',
    'discounts:read',
    'discounts:write',
    'reviews:read',
    'reviews:write',
  ]),
};

export const can = (role: Role, permission: Permission) => rolePermissions[role].has(permission);

export const isCustomer = (user: { role: Role }) => user.role === 'USER';
