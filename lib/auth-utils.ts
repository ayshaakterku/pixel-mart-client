export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  return trimmed;
}

export function loginHref(next?: string | null): string {
  const safe = safeNextPath(next);
  return safe ? `/login?next=${encodeURIComponent(safe)}` : "/login";
}

export function registerHref(next?: string | null): string {
  const safe = safeNextPath(next);
  return safe ? `/register?next=${encodeURIComponent(safe)}` : "/register";
}
