/** Only allow same-site paths, so a crafted link can't send people elsewhere after login. */
export function safeCallbackUrl(value: string | null | undefined): string {
  if (!value || !value.startsWith("/")) return "/";
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    return url.origin === base ? url.pathname + url.search + url.hash : "/";
  } catch {
    return "/";
  }
}

/** Link to a sign-in page that brings the visitor back to `from` afterwards. */
export function withCallback(page: "/login" | "/register", from: string): string {
  return from === "/" ? page : `${page}?callbackUrl=${encodeURIComponent(from)}`;
}
