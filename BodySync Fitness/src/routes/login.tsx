import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Mail, Lock, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Input, Label } from "@/components/UI";
import { useApp } from "@/state/AppState";
import { logMetric } from "@/lib/metrics";
import { supabase } from "@/integrations/supabase/client";
import { LoadingScreen } from "@/components/LoadingScreen";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — BodySync" },
      {
        name: "description",
        content: "Acesse sua conta BodySync e comece a treinar e comer melhor.",
      },
    ],
  }),
  component: LoginPage,
});

async function routeForUser(userId: string): Promise<"/treino" | "/onboarding/dados"> {
  const { data } = await supabase
    .from("usuarios")
    .select("id")
    .eq("id", userId)
    .maybeSingle();
  return data ? "/treino" : "/onboarding/dados";
}

function LoginPage() {
  const navigate = useNavigate();
  const { session, authReady } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!authReady || !session) return;
    let cancelled = false;
    setChecking(true);
    routeForUser(session.user.id).then((to) => {
      if (!cancelled) navigate({ to });
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, session, navigate]);

  const handleSignIn = async () => {
    if (!email || !password) {
      setError("Preencha e-mail e senha");
      return;
    }
    setError(null);
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      void logMetric("login", "erro_login");
      if (
        error.message.includes("Invalid login credentials") ||
        error.message.includes("invalid credentials")
      ) {
        setError("E-mail ou senha incorretos.");
      } else if (error.message.includes("Email not confirmed")) {
        setError("Confirme seu e-mail antes de entrar.");
      } else {
        setError(`Erro ao entrar: ${error.message}`);
      }
      return;
    }

    if (data?.session?.user) {
      void logMetric("login", "tentativa_login");
      const to = await routeForUser(data.session.user.id);
      navigate({ to });
    }
    setLoading(false);
  };

  if (checking || (authReady && session)) {
    return <LoadingScreen />;
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2" style={{ background: "#0A0A0A" }}>
      {/* Desktop branding pane (hidden on mobile) */}
      <div className="hidden lg:block">
        <BrandingPane />
      </div>

      {/* Mobile top branding */}
      <div
        className="lg:hidden"
        style={{
          background: "#0D0D0D",
          padding: "48px 24px 40px",
          borderBottom: "1px solid #2A2A2A",
        }}
      >
        <img
          src="/logo-bodysync.png"
          alt="BodySync"
          style={{
            width: "160px",
            height: "auto",
            objectFit: "contain",
            margin: "0 auto",
            display: "block",
            mixBlendMode: "screen",
          }}
        />
      </div>

      <div
        className="flex items-center justify-center"
        style={{ background: "#141414", padding: "40px 24px" }}
      >
        <div className="w-full max-w-[400px]">
          <h2 style={{ fontSize: 26, fontWeight: 700, color: "#EDE5CC" }}>Bem-vindo!</h2>
          <p style={{ marginTop: 4, fontSize: 14, color: "#8A8070" }}>
            Entre com sua conta para continuar.
          </p>

          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSignIn();
            }}
          >
            <div>
              <Label>E-mail</Label>
              <Input
                type="email"
                placeholder="voce@email.com"
                icon={<Mail size={18} />}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                disabled={loading}
              />
            </div>
            <div>
              <Label>Senha</Label>
              <Input
                type="password"
                placeholder="••••••••"
                icon={<Lock size={18} />}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                disabled={loading}
              />
            </div>

            {error && (
              <div
                style={{
                  borderRadius: 8,
                  background: "#2A1219",
                  border: "1px solid #CF6679",
                  color: "#CF6679",
                  padding: "10px 14px",
                  fontSize: 13,
                }}
              >
                {error}
              </div>
            )}

            <Button full type="submit" disabled={loading}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              Entrar
            </Button>

            <p
              className="pt-2 text-center"
              style={{ fontSize: 13, color: "#8A8070" }}
            >
              Não tem uma conta?{" "}
              <Link
                to="/cadastro"
                style={{ fontWeight: 600, color: "#8A9E6A" }}
                className="hover:underline"
              >
                Criar conta grátis
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export function BrandingPane() {
  return (
    <div
      className="relative flex h-full min-h-screen items-center justify-center overflow-hidden"
      style={{
        background: "#0D0D0D",
        borderRight: "1px solid #2A2A2A",
        padding: "32px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <img
          src="/logo-bodysync.png"
          alt="BodySync"
          style={{ width: "220px", height: "auto", objectFit: "contain", mixBlendMode: "screen" }}
        />
        <p style={{ color: "#8A8070", fontSize: "15px", letterSpacing: "0.5px" }}>
          Treine melhor, coma certo.
        </p>
      </div>
    </div>
  );
}
