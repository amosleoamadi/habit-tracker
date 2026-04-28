export function getSlug(name: string): string {
  return name
    .toLowerCase() // convert to lowercase
    .trim() // trim leading and trailing spaces
    .replace(/\s+/g, "-") // replace one or more spaces with a single hyphen
    .replace(/[^\w-]/g, ""); // remove non-alphanumeric characters except hyphens
}
