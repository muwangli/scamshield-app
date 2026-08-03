/** Prefer a public HTTPS base URL for email links (localhost links look like spam). */
export function resolveAppOrigin(requestOrigin: string): string {
  const configured =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "";
  if (configured) return configured.replace(/\/$/, "");
  return requestOrigin.replace(/\/$/, "");
}

export function isLocalOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1";
  } catch {
    return origin.includes("localhost");
  }
}
