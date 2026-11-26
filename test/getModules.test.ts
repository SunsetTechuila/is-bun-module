import { describe, expect, test } from "vitest";

import { BUN_MODULES, IMPLEMENTED_NODE_MODULES, BUN_BUILTIN_MODULES } from "@src/modules";

import {
  getBunModules,
  getBunImplementedNodeModules,
  getBunBuiltinModules,
  isBunModule,
  isBunImplementedNodeModule,
  isBunBuiltin,
} from "is-bun-module";

describe("Module lists checking", () => {
  const bunModulesList = [...BUN_MODULES.keys()];
  const nodeModulesList = [...IMPLEMENTED_NODE_MODULES.keys()];
  const builtinModulesList = [...BUN_BUILTIN_MODULES.keys()];

  test("getBunModules('latest') equals keys of bundled Bun modules", () => {
    expect(getBunModules("latest")).toEqual(expect.arrayContaining(bunModulesList));
  });
  test("getBunModules() returns only bun modules", () => {
    getBunModules().forEach((moduleName) => {
      expect(isBunModule(moduleName)).toBe(true);
    });
  });

  test("getBunImplementedNodeModules('latest') equals keys of bundled Node modules", () => {
    expect(getBunImplementedNodeModules("latest")).toEqual(expect.arrayContaining(nodeModulesList));
  });
  test("getBunImplementedNodeModules() returns only node modules", () => {
    getBunImplementedNodeModules().forEach((moduleName) => {
      expect(isBunImplementedNodeModule(moduleName)).toBe(true);
    });
  });
  test("getBunImplementedNodeModules() doesn't return not implemented node modules", () => {
    expect(getBunImplementedNodeModules("1.0.0")).not.toContain("http2");
  });

  test("getBunBuiltinModules('latest') equals keys of bundled Bun and Node modules", () => {
    expect(getBunBuiltinModules("latest")).toEqual(expect.arrayContaining(builtinModulesList));
  });
  test("getBunBuiltinModules() returns only built-in modules", () => {
    getBunBuiltinModules().forEach((moduleName) => {
      expect(isBunBuiltin(moduleName)).toBe(true);
    });
  });
});
