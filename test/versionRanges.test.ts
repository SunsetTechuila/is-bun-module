import { describe, expect, test } from "vitest";

import { normalizeRange } from "verkit";

describe("Version ranges parsing", () => {
  test("Node modules is parsebable", async () => {
    const nodeModules = (await import("@assets/implemented-node-modules.json")).default;

    for (const range of Object.values(nodeModules)) {
      expect(isValidRange(range)).toBe(true);
    }
  });

  test("Bun modules is parsebable", async () => {
    const bunModules = (await import("@assets/bun-modules.json")).default;

    for (const range of Object.values(bunModules)) {
      expect(isValidRange(range)).toBe(true);
    }
  });
});

function isValidRange(range: unknown): boolean {
  switch (typeof range) {
    case "boolean":
      return true;
    case "string":
      return Boolean(normalizeRange(range));
    default:
      return false;
  }
}
