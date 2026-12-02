import * as Sentry from "@sentry/nextjs";

Sentry.init({
  ...(process.env["NEXT_PUBLIC_SENTRY_DSN"] && { dsn: process.env["NEXT_PUBLIC_SENTRY_DSN"] }),
  tracesSampleRate: 1.0,
});
