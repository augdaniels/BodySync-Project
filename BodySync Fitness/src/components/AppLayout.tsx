import type { ReactNode } from "react";
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import { useApp } from "@/state/AppState";
import { LoadingScreen } from "@/components/LoadingScreen";

export function AppLayout({ children }: { children: ReactNode }) {
  const { authReady, session, profileLoaded, hasProfile } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      navigate({ to: "/login" });
      return;
    }
    if (profileLoaded && !hasProfile) {
      navigate({ to: "/onboarding/dados" });
    }
  }, [authReady, session, profileLoaded, hasProfile, navigate]);

  if (!authReady || !session || !profileLoaded || !hasProfile) {
    return <LoadingScreen />;
  }

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <main
        className="md-page-enter flex min-h-screen flex-1 flex-col overflow-x-hidden bg-background"
        style={{ paddingBottom: "var(--bottom-nav-pad, 80px)" }}
      >
        {children}
      </main>
      <BottomNav />
      {/* Disable bottom nav padding above sm */}
      <style>{`@media (min-width: 600px){main{--bottom-nav-pad:0px;}}`}</style>
    </div>
  );
}

export function AppHeader({
  title,
  subtitle,
  right,
  back,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <header className="bg-primary text-white px-4 py-3 sm:px-8 sm:py-5">
      {back && <div className="mb-2">{back}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1
            className="leading-tight font-semibold"
            style={{ fontSize: "clamp(20px, 4.5vw, 28px)", lineHeight: 1.2 }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-white/70" style={{ fontSize: "clamp(12px, 2.5vw, 14px)" }}>
              {subtitle}
            </p>
          )}
        </div>
        {right && <div className="flex items-center gap-2 flex-wrap">{right}</div>}
      </div>
    </header>
  );
}

export function HeaderBadge({ children }: { children: ReactNode }) {
  return (
    <span
      className="md-label-medium text-white"
      style={{
        borderRadius: 8,
        background: "rgba(255,255,255,0.15)",
        padding: "4px 12px",
        height: 28,
        display: "inline-flex",
        alignItems: "center",
      }}
    >
      {children}
    </span>
  );
}
