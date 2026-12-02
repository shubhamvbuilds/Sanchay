"use client";

import { SessionProvider } from "next-auth/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";
import { useEffect } from "react";
import { getQueryClient } from "@/lib/query-client";
import { initPostHog } from "@/lib/posthog";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "!bg-surface !text-fg !border-line-strong !rounded-xl !shadow-float !font-sans !text-[14px]",
          description: "!text-fg-2",
          actionButton: "!bg-fg !text-bg !rounded-md",
        },
      }}
    />
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  useEffect(() => {
    initPostHog();
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {/* The API token is a 1h JWT minted per session fetch; refresh well before expiry. */}
      <SessionProvider refetchInterval={20 * 60} refetchOnWindowFocus>
        <QueryClientProvider client={queryClient}>
          {children}
          <ThemedToaster />
        </QueryClientProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
