"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";

const POLL_MS = 4000;
const STORAGE_KEY = "gamearc:syncs-started-here";
/** Matches the backend's limit for a stuck sync: past it, stop following */
const FOLLOW_FOR_MS = 30 * 60 * 1000;

type Started = Record<string, number>;

function readStarted(): Started {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    return value && typeof value === "object" ? (value as Started) : {};
  } catch {
    return {};
  }
}

function writeStarted(started: Started) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(started));
  } catch {
    // Storage off (private mode): the page just won't follow the sync by itself
  }
}

/** Called when the admin clicks "Sync now": this tab then follows that sync until it ends. */
export function markSyncStartedHere(providerId: string) {
  writeStarted({ ...readStarted(), [providerId]: Date.now() });
}

/**
 * While a sync the admin started from this tab runs, re-reads the page so its status and counts update.
 * Background (scheduled) syncs aren't followed: the page shows them as running and only changes when
 * the admin reloads or acts, so nothing on the dashboard happens without a click.
 */
export default function SyncPoller({ providers }: { providers: { id: string; running: boolean }[] }) {
  const router = useRouter();
  const key = providers.map((p) => `${p.id}:${p.running}`).join(",");

  useEffect(() => {
    const started = readStarted();
    const now = Date.now();

    // Forget syncs that ended (or are too old to still be ours)
    let changed = false;
    for (const p of providers) {
      const at = started[p.id];
      if (at !== undefined && (!p.running || now - at > FOLLOW_FOR_MS)) {
        delete started[p.id];
        changed = true;
      }
    }
    if (changed) writeStarted(started);

    const following = providers.some((p) => p.running && started[p.id] !== undefined);
    if (!following) return;
    const timer = setInterval(() => router.refresh(), POLL_MS);
    return () => clearInterval(timer);
    // `key` stands for `providers` (a new array every render)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, router]);

  return null;
}
