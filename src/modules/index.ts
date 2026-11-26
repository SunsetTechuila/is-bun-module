import type { SemVerRange } from "verkit";

import { IMPLEMENTED_NODE_MODULES } from "./node";
import { BUN_MODULES } from "./bun";

export { BUN_MODULES, CURRENT_BUN_VERSION } from "./bun";
export { IMPLEMENTED_NODE_MODULES } from "./node";

export const BUN_BUILTIN_MODULES = new Map([...BUN_MODULES, ...IMPLEMENTED_NODE_MODULES]);

export type VersionRange = SemVerRange | boolean;
export type Modules = Map<string, VersionRange>;
