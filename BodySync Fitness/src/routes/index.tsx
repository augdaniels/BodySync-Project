import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useApp } from "@/state/AppState";
import { LoadingScreen } from "@/components/LoadingScreen";

export const Route = createFileRoute("/")({
  component: IndexRedirect,
});

function IndexRedirect() {
  const { authReady, session, profileLoaded, hasProfile } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      navigate({ to: "/login", replace: true });
      return;
    }
    if (!profileLoaded) return;
    navigate({
      to: hasProfile ? "/treino" : "/onboarding/dados",
      replace: true,
    });
  }, [authReady, session, profileLoaded, hasProfile, navigate]);

  return <LoadingScreen />;
}
