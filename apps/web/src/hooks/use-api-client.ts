"use client";

import { useSession } from "next-auth/react";
import { apiClient, setAccessToken } from "@/lib/api";

/** Returns the shared client and whether it is ready to make authenticated calls. */
export function useApiClient() {
  const { data: session, status } = useSession();
  // Set synchronously during render so queries enabled below already carry the token.
  if (session?.accessToken) setAccessToken(session.accessToken);
  if (status === "unauthenticated") setAccessToken(null);
  return { api: apiClient, ready: status === "authenticated" && Boolean(session?.accessToken) };
}
