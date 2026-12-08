"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { type ReactNode, useState } from "react";
import { SESSION_POLL_SECONDS } from "@/lib/auth/constants";
import AppToaster from "./app-toaster";

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {/* Polling keeps the access token refreshed while the dashboard is open (see lib/auth/constants) */}
      <SessionProvider refetchInterval={SESSION_POLL_SECONDS} refetchOnWindowFocus>
        <QueryClientProvider client={queryClient}>
          <NuqsAdapter>
            {children}
            <AppToaster />
          </NuqsAdapter>
        </QueryClientProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
