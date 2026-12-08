import { Suspense } from "react";
import SessionRefresh from "./_components/session-refresh";

/** The proxy sends a page load here when the access token is about to expire. */
export default function RefreshPage() {
  return (
    <main className="flex-center min-h-dvh bg-surface-base">
      <Suspense fallback={null}>
        <SessionRefresh />
      </Suspense>
    </main>
  );
}
