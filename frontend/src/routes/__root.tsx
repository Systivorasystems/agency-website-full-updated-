import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteChatbot } from "@/components/site/SiteChatbot";
import { Toaster } from "@/components/ui/sonner";
import { SplashScreen } from "@/components/site/SplashScreen";
import { servicesQuery, siteSettingsQuery } from "@/lib/content";
import { toSiteSettings } from "@/lib/settings-schema";
import { trackClick } from "@backend/tracking.functions";
import type { ClickEvent } from "@backend/tracking-schema";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Services and contact settings feed the header, footer and every page; plain rows only, so they can be sent to the browser.
  loader: async ({ context }) => {
    const [services, settings] = await Promise.all([
      context.queryClient.ensureQueryData(servicesQuery),
      context.queryClient.ensureQueryData(siteSettingsQuery),
    ]);
    return { services, settings };
  },
  head: ({ loaderData }) => {
    // Default Google title/description from admin → Settings. Each content route, / included, still sets its own head().
    // Never add og:image or twitter:image here: every page without its own would inherit the root's preview image.

    return {
      meta: [
        { title: "Systivora Systems | Innovative Tech Solutions" },
        {
          name: "description",
          content:
            "Systivora Systems builds modern websites, custom software and digital solutions for businesses worldwide.",
        },
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "author", content: "Systivora Systems" },
        { name: "theme-color", content: "#03121a" },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Systivora Systems" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "icon", href: "/favicon.png", type: "image/png" },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="intro-pending">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Admin and sign-in screens use their own layout without the public header, footer and intro animation. */
const isAppPath = (path: string) => /^\/(admin|auth)(\/|$)/.test(path);

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const appScreen = isAppPath(pathname);

  useEffect(() => {
    // Conversion clicks: every WhatsApp/email link, plus buttons marked data-track="quote" or "demo".
    // Counted anonymously (event + page only) and shown in admin → Overview.
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("a, button");
      if (!el) return;
      const page = window.location.pathname;
      if (isAppPath(page)) return;
      const marked = el.getAttribute("data-track");
      const href = el.getAttribute("href") ?? "";
      const event: ClickEvent["event"] | null =
        marked === "quote"
          ? "quote_click"
          : marked === "demo"
            ? "demo_click"
            : href.startsWith("https://wa.me/")
              ? "whatsapp_click"
              : href.startsWith("mailto:")
                ? "email_click"
                : null;
      if (!event) return;
      const detail = el.getAttribute("data-track-product") ?? undefined;
      void trackClick({ data: { event, page, detail } }).catch(() => {});
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    // The intro animation never runs on admin screens, so release any entrance animations waiting for it.
    if (appScreen) document.documentElement.classList.remove("intro-pending");
  }, [appScreen]);

  return (
    <QueryClientProvider client={queryClient}>
      {appScreen ? (
        <Outlet />
      ) : (
        <>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <SplashScreen />
          <SiteHeader />
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <main id="main" className="overflow-x-hidden">
            <Outlet />
          </main>
          <SiteFooter />
          <SiteChatbot />
        </>
      )}
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
