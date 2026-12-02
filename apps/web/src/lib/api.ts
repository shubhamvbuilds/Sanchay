import axios from "axios";
import { env } from "./env";

export const apiClient = axios.create({
  baseURL: `${env.NEXT_PUBLIC_API_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

/**
 * The session's API token lives here so every request carries it, including the
 * very first ones fired right after sign-in (no useEffect race).
 */
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function hasAccessToken() {
  return accessToken !== null;
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers["Authorization"] = `Bearer ${accessToken}`;
  return config;
});

export function apiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check that the API is running";
    const msg = (error.response.data as { message?: string } | undefined)?.message;
    if (msg && msg !== "Validation error") return msg;
  }
  return fallback;
}
