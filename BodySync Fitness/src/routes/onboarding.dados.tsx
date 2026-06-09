import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ArrowRight } from "lucide-react";
import { OnboardingShell, OnboardingGuard } from "@/components/OnboardingShell";
import { Button, Input, Label } from "@/components/UI";
import { useApp, type Sexo } from "@/state/AppState";
import { BackButton } from "@/components/BackButton";


export const Route = createFileRoute("/onboarding/dados")({
  head: () => ({
    meta: [
      { title: "Seus dados — BodySync" },
      { name: "description", content: "Conte sobre você para personalizarmos seu plano." },
    ],
  }),
  component: () => (
    <OnboardingGuard>
      <DadosPage />
    </OnboardingGuard>
  ),
});


function DadosPage() {
  const { data, setData } = useApp();
  const navigate = useNavigate();

  return (
    <OnboardingShell step={1} total={3} back={<BackButton tela="onboarding_dados" to="/login" />}>
      <div
        className="w-full max-w-[600px] rounded-[20px] bg-card p-10 shadow-card"
      >
        <h2 className="text-[24px] font-bold text-foreground">Sobre você</h2>
        <p className="mt-1 text-[14px] text-[color:var(--color-muted-foreground)]">
          Seus dados para personalizar treinos e cálculo calórico
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label>Nome completo</Label>
            <Input
              value={data.nome}
              placeholder="Seu nome"
              onChange={(e) => setData({ nome: e.target.value })}
            />
          </div>
          <div>
            <Label>E-mail</Label>
            <Input
              type="email"
              value={data.email}
              placeholder="voce@email.com"
              onChange={(e) => setData({ email: e.target.value })}
            />
          </div>
          <div>
            <Label>Data de nascimento</Label>
            <Input
              type="date"
              value={data.nascimento}
              onChange={(e) => setData({ nascimento: e.target.value })}
            />
          </div>
          <div>
            <Label>Sexo</Label>
            <div className="flex gap-2">
              {(["masculino", "feminino"] as Sexo[]).map((s) => {
                const active = data.sexo === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setData({ sexo: s })}
                    className={`flex-1 rounded-[8px] border-2 px-3 py-2.5 text-[14px] font-semibold capitalize transition-colors ${
                      active
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-white text-foreground hover:border-primary/40"
                    }`}
                    style={{ height: 44 }}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <Label>Peso atual (kg)</Label>
            <Input
              type="number"
              value={data.peso}
              onChange={(e) => setData({ peso: Number(e.target.value) || 0 })}
            />
          </div>
          <div>
            <Label>Altura (cm)</Label>
            <Input
              type="number"
              value={data.altura}
              onChange={(e) => setData({ altura: Number(e.target.value) || 0 })}
            />
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/login" })}
            className="flex-1"
          >
            <ChevronLeft size={18} />
            Voltar
          </Button>
          <Button
            onClick={() => navigate({ to: "/onboarding/objetivo" })}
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
