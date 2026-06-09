import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Mail, Lock, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Input, Label } from "@/components/UI";
import { BackButton } from "@/components/BackButton";
import { useApp } from "@/state/AppState";
import { BrandingPane } from "@/routes/login";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta — BodySync" },
      {
        name: "description",
        content: "Crie sua conta BodySync gratuitamente.",
      },
    ],
  }),
  component: CadastroPage,
});

function CadastroPage() {
  const navigate = useNavigate();
  const { session, authReady } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !session) return;
    navigate({ to: "/onboarding/dados" });
  }, [authReady, session, navigate]);

  const handleSignUp = async () => {
    setError(null);
    setConfirmError(null);

    if (!email) {
      setError("Preencha o e-mail");
      return;
    }
    if (password.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres");
      return;
    }
    if (password !== confirm) {
      setConfirmError("As senhas não coincidem");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { emailRedirectTo: undefined, data: {} },
    });
    setLoading(false);

    // Supabase returns a user with empty identities[] when email already exists
    // (and email confirmation is off).
    if (data?.user && data.user.identities && data.user.identities.length === 0) {
      setError("Este e-mail já está cadastrado. Faça login.");
      return;
    }

    if (error) {
      if (
        error.message.includes("already registered") ||
        error.message.includes("User already registered") ||
        error.message.includes("email already")
      ) {
        setError("Este e-mail já está cadastrado. Faça login.");
      } else if (error.status === 429) {
        setError("Muitas tentativas. Aguarde alguns minutos.");
      } else if (
        error.message.includes("password") ||
        error.message.includes("weak")
      ) {
        setError("A senha deve ter no mínimo 6 caracteres.");
      } else if (
        error.message.includes("invalid email") ||
        error.message.includes("valid email")
      ) {
        setError("Digite um e-mail válido.");
      } else {
        setError(`Erro: ${error.message}`);
      }
      return;
    }

    if (data?.user) {
      navigate({ to: "/onboarding/dados" });
    } else {
      setError("Erro inesperado. Tente novamente.");
    }
  };


  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <BrandingPane />

      <div className="flex flex-col bg-white">
        <div className="px-6 pt-6">
          <BackButton tela="cadastro" variant="light" to="/login" />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16 pt-4">
          <div className="w-full max-w-[400px]">
            <h2 className="text-[26px] font-bold text-foreground">
              Criar conta
            </h2>
            <p className="mt-1 text-[14px] text-[color:var(--color-muted-foreground)]">
              Comece sua jornada com a BodySync.
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void handleSignUp();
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
                <p
                  className="mt-1 text-[12px]"
                  style={{ color: "#64748B" }}
                >
                  Mínimo de 6 caracteres
                </p>
              </div>
              <div>
                <Label>Confirmar senha</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock size={18} />}
                  value={confirm}
                  onChange={(e) => {
                    setConfirm(e.target.value);
                    if (confirmError) setConfirmError(null);
                  }}
                  disabled={loading}
                />
                {confirmError && (
                  <p className="mt-1 text-[12px] text-red-700">
                    {confirmError}
                  </p>
                )}
              </div>

              {error && (
                <div className="rounded-[8px] bg-red-50 px-3 py-2 text-[13px] text-red-700">
                  {error}
                </div>
              )}

              <Button full type="submit" disabled={loading}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                Criar conta
              </Button>

              <p className="pt-2 text-center text-[13px] text-[color:var(--color-muted-foreground)]">
                Já tem uma conta?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-accent hover:underline"
                >
                  Fazer login
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
