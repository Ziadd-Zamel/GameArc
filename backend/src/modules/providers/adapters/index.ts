import { foxreload } from './foxreload';
import { galaxylink } from './galaxylink';
import { gamesdrop } from './gamesdrop';
import type { ProviderAdapter } from './types';

/** The three providers are fixed; a provider row's slug picks its adapter. */
const adapters: Record<string, ProviderAdapter> = { foxreload, galaxylink, gamesdrop };

export function getAdapter(slug: string): ProviderAdapter | undefined {
  return adapters[slug];
}
