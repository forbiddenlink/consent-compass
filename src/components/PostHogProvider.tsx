"use client";

import { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { PostHogConfig } from "posthog-js";
import { usePostHog } from "posthog-js/react";
import { PostHogProvider as PHProvider } from "posthog-js/react";
import { initPostHog } from "@/lib/posthog";

const posthogOptions: Partial<PostHogConfig> = {
  api_host:
    process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
  person_profiles: "identified_only",
  capture_pageview: false,
  // Every app shares one PostHog project, so each event names its app.
  loaded: (posthog) => {
    posthog.register({ app: "consent-compass" });
  },
};

function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const posthog = usePostHog();

  useEffect(() => {
    if (pathname && posthog) {
      let url = window.location.origin + pathname;
      const search = searchParams?.toString();
      if (search) url += "?" + search;
      posthog.capture("$pageview", { $current_url: url });
    }
  }, [pathname, searchParams, posthog]);

  return null;
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initPostHog();
  }, []);

  const phKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;

  if (!phKey) return <>{children}</>;

  return (
    <PHProvider
      apiKey={phKey}
      options={posthogOptions}
    >
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </PHProvider>
  );
}
