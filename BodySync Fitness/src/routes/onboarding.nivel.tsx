import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ChevronLeft, Check, Sprout, Activity, Award } from "lucide-react";
import { OnboardingShell, OnboardingGuard } from "@/components/OnboardingShell";
import { Button } from "@/components/UI";
import { useApp, type Nivel } from "@/state/AppState";
import { BackButton } from "@/components/BackButton";


export const Route = createFileRoute("/onboarding/nivel")({
  head: () => ({
    meta: [
      { title: "Seu nível — BodySync" },
      { name: "description", content: "Seu nível na musculação determina a intensidade." },
    ],
  }),
  component: () => (
    <OnboardingGuard>
      <NivelPage />
    </OnboardingGuard>
  ),

});

const opts: Array<{
  key: Nivel;
  title: string;
  desc: string;
  Icon: typeof Sprout;
}> = [
  { key: "iniciante", title: "Iniciante", desc: "Menos de 1 ano de treino. Exercícios básicos.", Icon: Sprout },
  { key: "intermediario", title: "Intermediário", desc: "1 a 3 anos de treino consistente.", Icon: Activity },
  { key: "avancado", title: "Avançado", desc: "Mais de 3 anos. Alta intensidade.", Icon: Award },
];

function NivelPage() {
  const { data, setData, saveProfile, pushToast } = useApp();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const finish = async () => {
    setSaving(true);
    const { error } = await saveProfile();
    setSaving(false);
    if (error) {
      pushToast("Erro ao salvar perfil");
      return;
    }
    navigate({ to: "/treino" });
  };

  return (
    <OnboardingShell step={3} total={3} back={<BackButton tela="onboarding_nivel" to="/onboarding/objetivo" />}>
      <div className="w-full max-w-[860px] rounded-[20px] bg-card p-10 shadow-card">
        <h2 className="text-[24px] font-bold text-foreground">
          Seu nível na musculação
        </h2>
        <p className="mt-1 text-[14px] text-[color:var(--color-muted-foreground)]">
          Vamos ajustar a intensidade dos treinos para você
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {opts.map(({ key, title, desc, Icon }) => {
            const active = data.nivel === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setData({ nivel: key })}
                className={`rounded-[12px] border-2 p-6 text-left transition-all ${
                  active
                    ? "border-accent bg-[color:var(--color-accent-faint)] shadow-card"
                    : "border-border bg-white hover:border-accent/40"
                }`}
              >
                <Icon size={32} className="text-accent" />
                <h3 className="mt-3 text-[17px] font-bold text-foreground">{title}</h3>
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
            onClick={() => navigate({ to: "/onboarding/objetivo" })}
            className="flex-1"
          >
            <ChevronLeft size={18} />
            Voltar
          </Button>
          <Button onClick={finish} disabled={saving} className="flex-1">
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
            Concluir e começar
          </Button>
        </div>
      </div>
    </OnboardingShell>
  );
}
