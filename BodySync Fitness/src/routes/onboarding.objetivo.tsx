import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { OnboardingShell, OnboardingGuard } from "@/components/OnboardingShell";
import { Button } from "@/components/UI";
import { useApp, type Objetivo } from "@/state/AppState";
import { BackButton } from "@/components/BackButton";


export const Route = createFileRoute("/onboarding/objetivo")({
  head: () => ({
    meta: [
      { title: "Seu objetivo — BodySync" },
      { name: "description", content: "Cutting ou bulking? Escolha seu objetivo." },
    ],
  }),
  component: () => (
    <OnboardingGuard>
      <ObjetivoPage />
    </OnboardingGuard>
  ),

});

const opts: Array<{
  key: Objetivo;
  title: string;
  desc: string;
  Icon: typeof TrendingDown;
}> = [
  {
    key: "cutting",
    title: "Cutting",
    desc: "Emagrecer e definir o corpo com déficit calórico controlado.",
    Icon: TrendingDown,
  },
  {
    key: "bulking",
    title: "Bulking",
    desc: "Ganhar massa muscular com superávit calórico e hipertrofia.",
    Icon: TrendingUp,
  },
];

function ObjetivoPage() {
  const { data, setData } = useApp();
  const navigate = useNavigate();

  return (
    <OnboardingShell step={2} total={3} back={<BackButton tela="onboarding_objetivo" to="/onboarding/dados" />}>
      <div className="w-full max-w-[720px] rounded-[20px] bg-card p-10 shadow-card">
        <h2 className="text-[24px] font-bold text-foreground">
          Qual é seu objetivo?
        </h2>
        <p className="mt-1 text-[14px] text-[color:var(--color-muted-foreground)]">
          Isso define seu plano de treino e metas calóricas
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {opts.map(({ key, title, desc, Icon }) => {
            const active = data.objetivo === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setData({ objetivo: key })}
                className={`rounded-[12px] border-2 p-6 text-left transition-all ${
                  active
                    ? "border-accent bg-[color:var(--color-accent-faint)] shadow-card"
                    : "border-border bg-white hover:border-accent/40"
                }`}
              >
                <Icon size={32} className="text-accent" />
                <h3 className="mt-3 text-[17px] font-bold text-foreground">
                  {title}
                </h3>
                <p className="mt-1 text-[13px] text-[color:var(--color-muted-foreground)]">
                  {desc}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/onboarding/dados" })}
            className="flex-1"
          >
            <ChevronLeft size={18} />
            Voltar
          </Button>
          <Button
            onClick={() => navigate({ to: "/onboarding/nivel" })}
            className="flex-1"
          >
            Próximo
            <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
}
