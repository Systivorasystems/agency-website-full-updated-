// Hostinger export: SSR is preserved and Nitro emits a Node server, not a static export.
import { defineConfig as defineLovableConfig } from "@lovable.dev/vite-tanstack-config";
import type { ConfigEnv, PluginOption, UserConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = path.dirname(fileURLToPath(import.meta.url));

// Files in ../backend/src are bundled into the frontend, but on a clean checkout
// (e.g. Hostinger) there is no backend/node_modules. Resolve their bare imports
// (zod, etc.) from the frontend's node_modules instead.
const resolveBackendDepsFromFrontend: PluginOption = {
  name: "resolve-backend-deps-from-frontend",
  enforce: "pre",
  async resolveId(source, importer, options) {
    if (!importer) return null;
    if (
      source.startsWith(".") ||
      source.startsWith("/") ||
      source.startsWith("\0") ||
      source.startsWith("@/") ||
      source.startsWith("@backend/") ||
      source.includes(":")
    ) {
      return null;
    }
    const importerPath = importer.split("?")[0]!.replace(/\\/g, "/");
    if (!importerPath.includes("/backend/src/")) return null;
    return this.resolve(source, path.join(frontendDir, "package.json"), {
      ...options,
      skipSelf: true,
    });
  },
};

const lovableConfig = defineLovableConfig({
  nitro: { preset: "node-server" },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

export default async (env: ConfigEnv): Promise<UserConfig> => {
  const config = await lovableConfig(env);
  // Vite 8 resolves tsconfig paths natively, so drop the bundled plugin to avoid its deprecation warning.
  const plugins = (config.plugins ?? []) as unknown as Array<{ name?: string } | null | undefined>;
  config.plugins = [
    ...(plugins.filter((plugin) => plugin?.name !== "vite-tsconfig-paths") as PluginOption[]),
    resolveBackendDepsFromFrontend,
  ];
  config.resolve = { ...config.resolve, tsconfigPaths: true };
  return config;
};