import { g2bulk } from './g2bulk';
import { foxreload } from './foxreload';
import { galaxylink } from './galaxylink';
import { gamesdrop } from './gamesdrop';
import type { ProviderAdapter } from './types';

/** The providers are fixed; a provider row's slug picks its adapter. */
const adapters: Record<string, ProviderAdapter> = {
  g2bulk,
  foxreload,
  galaxylink,
  gamesdrop,
};

export function getAdapter(slug: string): ProviderAdapter | undefined {
  return Object.hasOwn(adapters, slug) ? adapters[slug] : undefined;
}

export const supportedProviderSlugs = Object.keys(adapters);
