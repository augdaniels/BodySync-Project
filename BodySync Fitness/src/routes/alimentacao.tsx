import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Target, X } from "lucide-react";
import { AppLayout, AppHeader } from "@/components/AppLayout";
import { Button, Card, Pill, SectionLabel } from "@/components/UI";
import { LoadingOverlay } from "@/components/Feedback";
import { useApp, objetivoLabel } from "@/state/AppState";
import { mealTypeLabels, type MealType } from "@/data/meals";
import { supabase } from "@/integrations/supabase/client";
import { logMetric } from "@/lib/metrics";

export const Route = createFileRoute("/alimentacao")({
  head: () => ({
    meta: [
      { title: "Alimentação — BodySync" },
      { name: "description", content: "Gere refeições personalizadas com IA." },
    ],
  }),
  component: AlimentacaoPage,
});

function AlimentacaoPage() {
  const navigate = useNavigate();
  const { data, meta, proteinaMeta, setCurrentMeal, pushToast } = useApp();

  const [mealType, setMealType] = useState<MealType>("almoco");
  const [tags, setTags] = useState<string[]>(["frango", "arroz"]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const addTag = () => {
    const v = input.trim().toLowerCase();
    if (v && !tags.includes(v)) {
      setTags([...tags, v]);
      void logMetric("alimentacao", "ingrediente_adicionado");
      setFormError(null);
    }
    setInput("");
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const generate = async () => {
    if (tags.length === 0) {
      setFormError("Adicione pelo menos 1 ingrediente.");
      return;
    }
    setFormError(null);
    void logMetric("alimentacao", "gerar_refeicao");
    setLoading(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("gerar-refeicao", {
        body: {
          ingredientes: tags,
          tipo_refeicao: mealType,
          objetivo: data.objetivo,
          meta_calorica: meta,
        },
      });
      if (error || !res || res.error) {
        void logMetric("alimentacao", "erro_ia");
        pushToast("Erro ao gerar refeição. Tente novamente.");
        return;
      }
      setCurrentMeal({
        type: mealType,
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
      navigate({ to: "/resultado" });
    } catch {
      void logMetric("alimentacao", "erro_ia");
      pushToast("Erro ao gerar refeição. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const recent = data.savedMeals.slice(0, 2);

  return (
    <AppLayout>
      <AppHeader
        title="Alimentação"
        subtitle="Gere refeições personalizadas com IA"
      />

      <section
        className="grid grid-cols-1 gap-6 px-4 py-5 sm:px-8 sm:py-7 lg:grid-cols-[1fr_320px]"
      >
        {/* LEFT */}
        <div className="space-y-5">
          <Card className="p-6">
            <SectionLabel>Tipo de refeição</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(mealTypeLabels) as MealType[]).map((t) => (
                <Pill
                  key={t}
                  active={mealType === t}
                  onClick={() => setMealType(t)}
                >
                  {mealTypeLabels[t]}
                </Pill>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <SectionLabel>Ingredientes disponíveis</SectionLabel>
            <div
              className="flex flex-wrap items-center gap-2 rounded-[10px] border-[1.5px] border-[#333333] bg-[#1E1E1E] p-3 focus-within:border-[#8A9E6A]"
              style={{ minHeight: 56 }}
            >
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-[20px] bg-primary px-3 py-1 text-[13px] font-medium text-white"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => removeTag(t)}
                    className="text-white/70 hover:text-white"
                    aria-label={`Remover ${t}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="ex: tomate, atum..."
                className="flex-1 min-w-[120px] border-none bg-transparent font-sans text-[14px] outline-none !text-[#EDE5CC] caret-[#8A9E6A] placeholder:text-[#4A4440]"
              />
            </div>
            <p className="mt-2 text-[12px] text-[color:var(--color-muted-foreground)]">
              Pressione Enter para adicionar cada ingrediente
            </p>
          </Card>

          <div
            className="flex items-start gap-3 rounded-[8px] border bg-[color:var(--color-accent-faint)] px-4 py-3.5"
            style={{ borderColor: "#A9DFBF" }}
          >
            <Target size={18} className="mt-0.5 shrink-0 text-accent" />
            <p className="text-[13px] text-foreground">
              Objetivo: <strong>{objetivoLabel[data.objetivo]}</strong> ·
              Meta calórica diária: <strong>{meta} kcal</strong>
            </p>
          </div>

          {formError && (
            <div className="rounded-[8px] bg-red-50 px-3 py-2 text-[13px] text-red-700">
              {formError}
            </div>
          )}

          <Button full onClick={generate} style={{ height: 52 }}>
            <Sparkles size={18} />
            Gerar Refeição com IA
          </Button>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="mb-3 text-[15px] font-bold text-foreground">
              Perfil Nutricional
            </h3>
            <ProfileRow label="Objetivo" value={objetivoLabel[data.objetivo]} />
            <ProfileRow label="Meta calórica" value={`${meta} kcal`} />
            <ProfileRow label="Proteína/dia" value={`~${proteinaMeta}g`} />
          </Card>

          <Card className="p-5">
            <h3 className="mb-3 text-[15px] font-bold text-foreground">
              Refeições Salvas Recentes
            </h3>
            {recent.length === 0 ? (
              <p className="text-[13px] text-[color:var(--color-muted-foreground)]">
                Nenhuma refeição salva ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {recent.map((m) => (
                  <div key={m.id} className="border-b border-border pb-2 last:border-b-0">
                    <p className="text-[13px] font-semibold text-foreground">
                      {m.nome}
                    </p>
                    <p className="text-[11px] text-[color:var(--color-muted-foreground)]">
                      {mealTypeLabels[m.type]} · {m.calorias} kcal
                    </p>
                  </div>
                ))}
              </div>
            )}
            <Link to="/salvas" className="mt-4 block">
              <Button variant="outline" full>
                Ver todas as salvas
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {loading && <LoadingOverlay label="A IA está criando sua refeição..." />}
    </AppLayout>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2 text-[13px] last:border-b-0">
      <span className="text-[color:var(--color-muted-foreground)]">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}
