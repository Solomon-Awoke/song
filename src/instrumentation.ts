import * as Sentry from "@sentry/nextjs";

// Error logging with Sentry (free tier). Does nothing unless a DSN is set:
// NEXT_PUBLIC_SENTRY_DSN (or SENTRY_DSN for server-only).
const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

export function register() {
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
    // Errors only, no performance tracing, to stay well inside the free quota.
    tracesSampleRate: 0,
  });
}

export const onRequestError = Sentry.captureRequestError;
