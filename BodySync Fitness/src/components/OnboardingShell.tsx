import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useApp } from "@/state/AppState";
import { LoadingScreen } from "@/components/LoadingScreen";

export function OnboardingGuard({ children }: { children: ReactNode }) {
  const { authReady, session, profileLoaded, hasProfile } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      navigate({ to: "/login" });
      return;
    }
    if (profileLoaded && hasProfile) {
      navigate({ to: "/treino" });
    }
  }, [authReady, session, profileLoaded, hasProfile, navigate]);

  if (!authReady || !session || !profileLoaded || hasProfile) {
    return <LoadingScreen />;
  }
  return <>{children}</>;
}


export function OnboardingShell({
  step,
  total,
  back,
  children,
}: {
  step: number;
  total: number;
  back?: ReactNode;
  children: ReactNode;
}) {
  const pct = Math.round((step / total) * 100);
  return (
    <div className="min-h-screen md-page-enter" style={{ background: "#0A0A0A" }}>
      <header
        className="px-4 py-4 sm:px-12 sm:py-5"
        style={{ background: "#0D0D0D", borderBottom: "1px solid #2A2A2A" }}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            {back}
            <img
              src="/logo-bodysync.png"
              alt="BodySync"
              style={{ height: "40px", width: "auto", objectFit: "contain", mixBlendMode: "screen" }}
            />
          </div>
          <span className="md-label-medium" style={{ color: "#8A8070" }}>
            Passo {step} de {total}
          </span>
        </div>
        <div
          className="mt-3 overflow-hidden rounded-full"
          style={{ height: 4, background: "rgba(255,255,255,0.1)" }}
        >
          <div
            className="h-full rounded-full md-transition"
            style={{ width: `${pct}%`, background: "#8A9E6A" }}
          />
        </div>
      </header>
      <main className="flex justify-center px-4 py-8 sm:px-6 sm:py-12">{children}</main>
    </div>
  );
}
