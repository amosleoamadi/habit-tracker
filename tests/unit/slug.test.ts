import { describe, it, expect } from "vitest";
import { getSlug } from "@/lib/slug";

describe("getHabitSlug", () => {
  it("returns lowercase hyphenated slug for a basic habit name", () => {
    expect(getSlug("Drink Water")).toBe("drink-water");
    expect(getSlug("Read Books")).toBe("read-books");
    expect(getSlug("Exercise Daily")).toBe("exercise-daily");
  });

  it("trims outer spaces and collapses repeated internal spaces", () => {
    expect(getSlug("  Drink Water  ")).toBe("drink-water");
    expect(getSlug("Drink    Water")).toBe("drink-water");
    expect(getSlug("  Multiple   Spaces   Here  ")).toBe(
      "multiple-spaces-here",
    );
  });

  it("removes non alphanumeric characters except hyphens", () => {
    expect(getSlug("Drink! Water?")).toBe("drink-water");
    expect(getSlug("Read @ Books!")).toBe("read-books");
    expect(getSlug("Exercise (Daily)")).toBe("exercise-daily");
  });
});
