import React from "react";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  ScriptOnce,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryClient } from "../router";

import { AuthProvider, useAuth } from "@/lib/auth";
import type { AuthState } from "@/lib/auth";
import appCss from "../styles.css?url";
import { getPublicTracking } from "@/lib/tracking.functions.server";

type TrackingData = {
  gtm_id?: string | null;
  ga4_id?: string | null;
  fb_pixel_id?: string | null;
  tiktok_pixel_id?: string | null;
  custom_head_scripts?: string | null;
  custom_body_scripts?: string | null;
  site_verification_google?: string | null;
  site_verification_bing?: string | null;
};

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

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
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

export const Route = createRootRouteWithContext<{ queryClient: typeof queryClient }>()({
  loader: async () => {
    try {
      const { query } = await import("@/lib/db.server");
      const { rows } = await query(
        `SELECT gtm_id, ga4_id, fb_pixel_id, tiktok_pixel_id,
                custom_head_scripts, custom_body_scripts,
                site_verification_google, site_verification_bing
           FROM settings WHERE id = 1 LIMIT 1`,
      );
      return { tracking: (rows[0] ?? {}) as TrackingData };
    } catch {
      return { tracking: {} as TrackingData };
    }
  },
  head: ({ loaderData }) => {
    const t = loaderData?.tracking ?? {};
    const extraScripts: any[] = [];
    if (t.gtm_id) {
      extraScripts.push({
        children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${t.gtm_id}');`,
      });
    }
    if (t.ga4_id && !t.gtm_id) {
      extraScripts.push({ src: `https://www.googletagmanager.com/gtag/js?id=${t.ga4_id}`, async: true });
      extraScripts.push({ children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${t.ga4_id}');` });
    }
    const extraMeta: any[] = [];
    if (t.site_verification_google) extraMeta.push({ name: "google-site-verification", content: t.site_verification_google });
    if (t.site_verification_bing) extraMeta.push({ name: "msvalidate.01", content: t.site_verification_bing });
    return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#0a0a0a" },
      { title: "Individual Construct — Terasament, săpături și amenajări exterioare în Chișinău" },
      {
        name: "description",
        content:
          "Individual Construct execută săpături pentru fundații, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare în Chișinău și împrejurimi.",
      },
      {
        property: "og:title",
        content: "Individual Construct — Terasament, săpături și amenajări exterioare",
      },
      {
        property: "og:description",
        content:
          "Săpături, terasamente, demolări, canalizare, pavaje și asfaltare în Chișinău. Utilaje proprii.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Individual Construct" },
      { property: "og:locale", content: "ro_MD" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Individual Construct",
          url: "https://individual.mdn.md",
          logo: "https://individualconstruct.md/favicon.ico",
          areaServed: "Chișinău, Republica Moldova",
          telephone: "+37379010026",
        }),
      },
      ...extraScripts,
    ],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#0a0a0a" },
      { title: "Individual Construct — Terasament, săpături și amenajări exterioare în Chișinău" },
      { name: "description", content: "Individual Construct execută săpături pentru fundații, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare în Chișinău și împrejurimi." },
      { property: "og:title", content: "Individual Construct — Terasament, săpături și amenajări exterioare" },
      { property: "og:description", content: "Săpături, terasamente, demolări, canalizare, pavaje și asfaltare în Chișinău. Utilaje proprii." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Individual Construct" },
      { property: "og:locale", content: "ro_MD" },
      ...extraMeta,
    ],
  };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro">
      <head>
        <HeadContent />
        <ScriptOnce>{`window.dataLayer = window.dataLayer || [];`}</ScriptOnce>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function BodyTracking() {
  const { tracking } = Route.useLoaderData() as { tracking: TrackingData };
  // Client-only — prevents hydration mismatch (React error #418)
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);
  if (!mounted || !tracking) return null;
  return (
    <>
      {tracking.gtm_id && (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${tracking.gtm_id}`}
            height="0" width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      )}
      {tracking.fb_pixel_id && (
        <script dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${tracking.fb_pixel_id}');fbq('track','PageView');` }} />
      )}
      {tracking.tiktok_pixel_id && (
        <script dangerouslySetInnerHTML={{ __html: `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${tracking.tiktok_pixel_id}');ttq.page();}(window,document,'ttq');` }} />
      )}
      {tracking.custom_body_scripts && (
        <div dangerouslySetInnerHTML={{ __html: tracking.custom_body_scripts }} />
      )}
    </>
  );
}

function RootComponent() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BodyTracking />
        <Outlet />
      </AuthProvider>
    </QueryClientProvider>
  );
}
