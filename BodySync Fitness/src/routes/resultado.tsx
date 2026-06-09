import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Bookmark, RefreshCw, Sparkles } from "lucide-react";
import { AppLayout, AppHeader, HeaderBadge } from "@/components/AppLayout";
import { Button, Card } from "@/components/UI";
import { LoadingOverlay } from "@/components/Feedback";
import { BackButton } from "@/components/BackButton";
import { DifficultyModal } from "@/components/DifficultyModal";
import { useApp } from "@/state/AppState";
import { mealTypeLabels } from "@/data/meals";
import { supabase } from "@/integrations/supabase/client";
import { logMetric } from "@/lib/metrics";

export const Route = createFileRoute("/resultado")({
  head: () => ({
    meta: [
      { title: "Refeição gerada — BodySync" },
      { name: "description", content: "Sua refeição personalizada gerada por IA." },
    ],
  }),
  component: ResultadoPage,
});

function ResultadoPage() {
  const navigate = useNavigate();
  const { currentMeal, setCurrentMeal, saveCurrentMeal, data, meta, pushToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);

  if (!currentMeal) {
    return (
      <AppLayout>
        <AppHeader
          back={<BackButton label="Voltar para Alimentação" tela="resultado" to="/alimentacao" />}
          title="Nenhuma refeição"
        />
        <div className="p-8">
          <Button onClick={() => navigate({ to: "/alimentacao" })}>
            Voltar para Alimentação
          </Button>
        </div>
      </AppLayout>
    );
  }

  const m = currentMeal;

  const regen = async () => {
    setLoading(true);
    void logMetric("resultado", "regerar_refeicao");
    try {
      const { data: res, error } = await supabase.functions.invoke("gerar-refeicao", {
        body: {
          ingredientes: m.ingredientes.map((i) => i.item),
          tipo_refeicao: m.type,
          objetivo: data.objetivo,
          meta_calorica: meta,
        },
      });
      if (error || !res || res.error) {
        pushToast("Erro ao gerar refeição. Tente novamente.");
        return;
      }
      setCurrentMeal({
        type: m.type,
        nome: res.nome ?? "Refeição",
        calorias: Number(res.calorias) || 0,
        proteina: Number(res.proteina_g) || 0,
        carbo: Number(res.carbo_g) || 0,
        gordura: Number(res.gordura_g) || 0,
        preparo: res.preparo ?? "",
        ingredientes: Array.isArray(res.ingredientes)
          ? res.ingredientes.map((i: { item: string; quantidade?: string; qtd?: string }) => ({
              item: i.item,
              qtd: i.quantidade ?? i.qtd ?? "",
            }))
          : [],
      });
    } catch {
      pushToast("Erro ao gerar refeição. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const onSave = async () => {
    await saveCurrentMeal();
    void logMetric("resultado", "salvar_refeicao");
    setRatingOpen(true);
  };

  return (
    <AppLayout>
      <AppHeader
        back={<BackButton label="Voltar para Alimentação" tela="resultado" to="/alimentacao" />}
        title={m.nome}
        subtitle={`${mealTypeLabels[m.type]} · Gerado pela IA`}
        right={
          <HeaderBadge>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={12} />
              IA Gerou
            </span>
          </HeaderBadge>
        }
      />

      <section
        className="grid grid-cols-1 gap-6 px-4 py-5 sm:px-8 sm:py-7 lg:grid-cols-[1fr_320px]"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MacroBox value={m.calorias} label="kcal" highlight />
            <MacroBox value={`${m.proteina}g`} label="Proteína" />
            <MacroBox value={`${m.carbo}g`} label="Carboidrato" />
            <MacroBox value={`${m.gordura}g`} label="Gordura" />
          </div>

          <Card className="p-6">
            <h3 className="mb-4 text-[15px] font-bold text-foreground">
              Ingredientes e quantidades
            </h3>
            <div>
              {m.ingredientes.map((ing) => (
                <div
                  key={ing.item}
                  className="flex items-center justify-between border-b border-border py-3 text-[14px] last:border-b-0"
                >
                  <span className="text-foreground">{ing.item}</span>
                  <span className="font-semibold text-[color:var(--color-muted-foreground)]">
                    {ing.qtd}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-6">
            <h3 className="mb-3 text-[15px] font-bold text-foreground">
              Modo de preparo
            </h3>
            <p className="text-[14px] leading-[1.7] text-foreground">
              {m.preparo}
            </p>
          </Card>

          <Button full onClick={onSave}>
            <Bookmark size={18} />
            Salvar Refeição
          </Button>
          <Button variant="ghost" full onClick={regen}>
            <RefreshCw size={18} />
            Gerar Outra Sugestão
          </Button>
        </div>
      </section>

      {loading && <LoadingOverlay label="A IA está criando sua refeição..." />}
      <DifficultyModal
        open={ratingOpen}
        tarefa="refeicao"
        onClose={() => setRatingOpen(false)}
      />
    </AppLayout>
  );
}

function MacroBox({
  value,
  label,
  highlight,
}: {
  value: number | string;
  label: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center"
      style={{
        background: "#1E1E1E",
        border: "1px solid #333333",
        borderRadius: 12,
        padding: "16px 12px",
      }}
    >
      <span
        style={{
          color: highlight ? "#8A9E6A" : "#EDE5CC",
          fontSize: 24,
          fontWeight: 800,
          lineHeight: 1.2,
        }}
      >
        {value}
      </span>
      <span
        style={{
          color: "#8A8070",
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.5px",
          marginTop: 4,
        }}
      >
        {label}
      </span>
    </div>
  );
}
