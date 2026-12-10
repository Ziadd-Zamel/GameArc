import { fazercards } from './fazercards';
import { foxreload } from './foxreload';
import { galaxylink } from './galaxylink';
import { gamesdrop } from './gamesdrop';
import { resellcodes } from './resellcodes';
import type { ProviderAdapter } from './types';

/** The providers are fixed; a provider row's slug picks its adapter. */
const adapters: Record<string, ProviderAdapter> = {
  fazercards,
  foxreload,
  galaxylink,
  gamesdrop,
  resellcodes,
};

export function getAdapter(slug: string): ProviderAdapter | undefined {
  return adapters[slug];
}
