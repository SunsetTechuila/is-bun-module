import type { Options } from "semantic-release";

export default {
  branches: "master",
  plugins: [
    ["@semantic-release/commit-analyzer", { preset: "conventionalcommits" }],
    ["@semantic-release/release-notes-generator", { preset: "conventionalcommits" }],
    [
      "@semantic-release/exec",
      { prepareCmd: "bun pm pkg set version=${nextRelease.version} && bun pm pack" },
    ],
    ["@semantic-release/github", { assets: { path: "*.tgz" } }],
    "@semantic-release/npm",
  ],
} satisfies Options;
