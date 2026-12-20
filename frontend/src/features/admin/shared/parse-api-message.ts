export function parseApiMessage(data: unknown): string {
  if (data && typeof data === "object" && "message" in data) {
    const msg = (data as { message?: string | string[] }).message;
    return Array.isArray(msg) ? msg.join(", ") : String(msg ?? "");
  }
  return "";
}
