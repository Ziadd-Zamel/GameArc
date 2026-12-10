/**
 * The dashboard lives under this hidden path; the store is everything else.
 * Never link to it from the store.
 */
export const DASHBOARD_PATH = "/xzamel-sequre-dashboard-zamelx";

/** Where staff sign in */
export const DASHBOARD_LOGIN_PATH = `${DASHBOARD_PATH}/login`;

/** Where customers sign in */
export const STORE_LOGIN_PATH = "/login";

/** True for a path (without the locale) inside the dashboard */
export const isDashboardPath = (path: string) =>
  path === DASHBOARD_PATH || path.startsWith(`${DASHBOARD_PATH}/`);
