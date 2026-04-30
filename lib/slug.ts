export function getSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Keep only letters, numbers, spaces, and hyphens
    .replace(/\s+/g, "-") // Replace spaces with single hyphens
    .replace(/-+/g, "-") // Collapse multiple hyphens into single hyphen
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}
