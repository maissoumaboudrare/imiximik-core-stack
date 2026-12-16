export const privateRoutePrefixes = ["account", "admin", "auth", "api", "login", "private"] as const;

export function isPrivatePath(path: string) {
  try {
    const section = decodeURIComponent(path.split("/")[1] ?? "").toLowerCase();
    return privateRoutePrefixes.some((prefix) => prefix === section);
  } catch {
    return true;
  }
}
