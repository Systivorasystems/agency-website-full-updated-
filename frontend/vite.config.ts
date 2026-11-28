// Hostinger export: SSR is preserved and Nitro emits a Node server, not a static export.
import { defineConfig as defineLovableConfig } from "@lovable.dev/vite-tanstack-config";
import type { ConfigEnv, PluginOption, UserConfig } from "vite";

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
  config.plugins = plugins.filter(
    (plugin) => plugin?.name !== "vite-tsconfig-paths",
  ) as PluginOption[];
  config.resolve = { ...config.resolve, tsconfigPaths: true };
  return config;
};
