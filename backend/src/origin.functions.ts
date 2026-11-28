import { createServerFn } from "@tanstack/react-start";
import { SITE_ORIGIN } from "./site-config";
export const getRequestOrigin = createServerFn({ method: "GET" }).handler(() => SITE_ORIGIN);
export const absoluteUrl = (origin: string, path: string | null | undefined) =>
  !path
    ? undefined
    : /^https:\/\//.test(path)
      ? path
      : path.startsWith("/") && !path.startsWith("//")
        ? `${origin}${path}`
        : undefined;
