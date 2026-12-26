/*
 * A Steam quick invite link (https://s.team/p/abcd-efgh/ABCDEFGH), found in whatever was pasted: with or without
 * https, or inside a message. Mirrors steamInviteField in backend/src/modules/orders/orders.schema.ts.
 */
const FIND = /(?:^|[\s/])s\.team\/p\/([a-z]{1,5}-[a-z]{1,5})\/([a-z0-9]{6,12})(?![a-z0-9])/i;

export const STEAM_INVITE = /^https:\/\/s\.team\/p\/[a-z]{1,5}-[a-z]{1,5}\/[a-z0-9]{6,12}$/i;

export function findSteamInvite(text: string) {
  const m = FIND.exec(text);
  return m && `https://s.team/p/${m[1]}/${m[2]}`;
}
