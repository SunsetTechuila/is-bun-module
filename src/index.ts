import { SemVer, satisfies } from "semver";

import bunModules from "@assets/bun-modules.json";
import implementedNodeModules from "@assets/implemented-node-modules.json";

type VersionRange = string | boolean;
type Modules = Record<string, VersionRange>;

type SemVerBaseStringified = `${bigint}.${bigint}.${bigint}`;
type SemVerStringifiedWithReleaseName = `${SemVerBaseStringified}-${string}`;
type SemVerStringified = SemVerBaseStringified | SemVerStringifiedWithReleaseName;
export type BunVersion = SemVerStringified | "latest";

export const MINIMUM_BUN_VERSION = "1.0.0" satisfies SemVerBaseStringified;
const MINIMUM_BUN_SEMVER = new SemVer(MINIMUM_BUN_VERSION);
const LATEST_BUN_SEMVER = new SemVer("999.999.999");
const CURRENT_BUN_VERSION = globalThis.Bun?.version as string | undefined;
const CURRENT_BUN_SEMVER =
  CURRENT_BUN_VERSION && CURRENT_BUN_VERSION[0] !== "0"
    ? new SemVer(CURRENT_BUN_VERSION)
    : LATEST_BUN_SEMVER;

if (CURRENT_BUN_VERSION) {
  // don't do the same with node modules because `builtinModules` in bun contains even not implemented node modules
  const { builtinModules } = require("node:module");
  for (const moduleName of builtinModules) {
    if (moduleName.startsWith("bun:")) {
      (bunModules as Modules)[moduleName] ??= `>=${CURRENT_BUN_VERSION}`;
    }
  }
}

const bunBuiltinModules = { ...bunModules, ...implementedNodeModules };

/**
 * Checks if the given module name is a native Bun module.
 * @param moduleName - The name of the module to check
 * @param bunVersion - The Bun version to check against. Defaults to the current Bun version if available and is equal to or greater than 1.0.0, otherwise "latest".
 * @returns `true` if the module is a Bun module, `false` otherwise
 */
export function isBunModule(moduleName: string, bunVersion?: BunVersion): boolean {
  return checkModule(moduleName, bunModules, bunVersion);
}

/**
 * Checks if the given module name is a Node.js module implemented in Bun.
 * @param moduleName - The name of the module to check
 * @param bunVersion - The Bun version to check against. Defaults to the current Bun version if available and is equal to or greater than 1.0.0, otherwise "latest".
 * @returns `true` if the module is a Node.js module implemented in Bun, `false` otherwise
 */
export function isBunImplementedNodeModule(moduleName: string, bunVersion?: BunVersion): boolean {
  return checkModule(moduleName, implementedNodeModules, bunVersion);
}

/**
 * Checks if the given module name is a Bun builtin (either a Bun module or a Node.js module implemented in Bun).
 * @param moduleName - The name of the module to check
 * @param bunVersion - The Bun version to check against. Defaults to the current Bun version if available and is equal to or greater than 1.0.0, otherwise "latest".
 * @returns `true` if the module is a Bun builtin, `false` otherwise
 */
export function isBunBuiltin(moduleName: string, bunVersion?: BunVersion): boolean {
  return checkModule(moduleName, bunBuiltinModules, bunVersion);
}

/**
 * Gets a list of all native Bun modules.
 * @param bunVersion - The Bun version to check against. Defaults to the current Bun version if available and is equal to or greater than 1.0.0, otherwise "latest".
 * @returns An array of module names
 */
export function getBunModules(bunVersion?: BunVersion): string[] {
  return getModules(bunModules, bunVersion);
}

/**
 * Gets a list of all Node.js modules implemented in Bun.
 * @param bunVersion - The Bun version to check against. Defaults to the current Bun version if available and is equal to or greater than 1.0.0, otherwise "latest".
 * @returns An array of module names
 */
export function getBunImplementedNodeModules(bunVersion?: BunVersion): string[] {
  return getModules(implementedNodeModules, bunVersion);
}

/**
 * Gets a list of all Bun builtin modules (both Bun modules and Node.js modules implemented in Bun).
 * @param bunVersion - The Bun version to check against. Defaults to the current Bun version if available and is equal to or greater than 1.0.0, otherwise "latest".
 * @returns An array of module names
 */
export function getBunBuiltinModules(bunVersion?: BunVersion): string[] {
  return getModules(bunBuiltinModules, bunVersion);
}

function checkModule(moduleName: unknown, modules: Modules, bunVersion?: BunVersion): boolean {
  if (typeof moduleName !== "string") throw new TypeError("Module name must be a string");
  if (!Object.hasOwn(modules, moduleName)) return false;

  const normalizedBunVersion = normalizeBunVersion(bunVersion);
  return satisfiesVersionRange(normalizedBunVersion, modules[moduleName]!);
}

function getModules(modules: Modules, bunVersion?: BunVersion): string[] {
  const normalizedBunVersion = normalizeBunVersion(bunVersion);
  const result: string[] = [];

  for (const moduleName in modules) {
    if (
      Object.hasOwn(modules, moduleName) &&
      satisfiesVersionRange(normalizedBunVersion, modules[moduleName]!)
    ) {
      result.push(moduleName);
    }
  }

  return result;
}

function satisfiesVersionRange(version: SemVer, versionRange: VersionRange): boolean {
  if (typeof versionRange === "boolean") return versionRange;
  return satisfies(version, versionRange);
}

function normalizeBunVersion(version?: unknown): SemVer {
  if (version == undefined) return CURRENT_BUN_SEMVER;
  if (typeof version !== "string") throw new TypeError("Bun version must be a string");
  if (version === "latest") return LATEST_BUN_SEMVER;

  const parsed = new SemVer(version);
  if (parsed.compare(MINIMUM_BUN_SEMVER) < 0) {
    throw new RangeError(`Bun version must be at least ${MINIMUM_BUN_SEMVER.toString()}`);
  }

  return parsed;
}
