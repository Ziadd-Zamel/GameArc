/* Users as the API returns them (admins and customers share one model). */

declare type Role = "USER" | "ADMIN";

declare type ApiUser = {
  id: string;
  email: string;
  phone: string | null;
  name: string | null;
  role: Role;
  isPhoneVerified: boolean;
  isActive: boolean;
  /** Customers have one; admins don't */
  zone: Zone | null;
  createdAt: string;
  updatedAt: string;
};
