import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { AppLayout, AppHeader } from "@/components/AppLayout";
import { Button, Card, Pill } from "@/components/UI";
import { BackButton } from "@/components/BackButton";
import { useApp, type SavedMeal } from "@/state/AppState";
import { mealTypeLabels, type MealType } from "@/data/meals";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/salvas")({
  head: () => ({
    meta: [
      { title: "Refeições Salvas — BodySync" },
      { name: "description", content: "Suas refeições favoritas salvas." },
    ],
  }),
  component: SalvasPage,
});

type Filter = "todas" | MealType;

function SalvasPage() {
  const { data, refreshSavedMeals } = useApp();
  const [filter, setFilter] = useState<Filter>("todas");
  const [selected, setSelected] = useState<SavedMeal | null>(null);
  const [removing, setRemoving] = useState(false);

  const list = data.savedMeals.filter((m) =>
    filter === "todas" ? true : m.type === filter,
  );

  const removeMeal = async () => {
    if (!selected) return;
    if (!confirm("Tem certeza que deseja remover esta receita?")) return;
    setRemoving(true);
    try {
      const { error } = await supabase
        .from("refeicoes_salvas")
        .delete()
        .eq("id", selected.id);
      if (error) throw error;
      await refreshSavedMeals();
      toast.success("Receita removida.");
      setSelected(null);
    } catch (e) {
      toast.error(`Falha: ${(e as Error).message}`);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <AppLayout>
      <AppHeader
        back={<BackButton label="Voltar para Alimentação" tela="salvas" to="/alimentacao" />}
        title={
          <span className="inline-flex items-center gap-3">
            Refeições Salvas
            <span className="rounded-[20px] bg-white/15 px-3 py-1 text-[13px] font-semibold">
              {data.savedMeals.length}
            </span>
          </span>
        }
      />

      <section className="space-y-5 px-4 py-5 sm:px-8 sm:py-7">
        <div className="flex flex-wrap gap-2">
          {(["todas", "cafe", "almoco", "jantar", "lanche"] as Filter[]).map(
            (f) => (
              <Pill
                key={f}
                active={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === "todas" ? "Todas" : mealTypeLabels[f]}
              </Pill>
            ),
          )}
        </div>

        {list.length === 0 ? (
          <Card className="p-10 text-center">
            <p className="text-[14px] text-[color:var(--color-muted-foreground)]">
              Nenhuma refeição salva ainda. Gere sua primeira refeição!
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {list.map((m) => (
              <Card
                key={m.id}
                hover
                className="flex cursor-pointer items-center justify-between p-5"
              >
                <button
                  type="button"
                  onClick={() => setSelected(m)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-foreground">
                      {m.nome}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[color:var(--color-muted-foreground)]">
                      {mealTypeLabels[m.type]} ·{" "}
                      {new Date(m.savedAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <span className="text-[18px] font-extrabold text-accent">
                    {m.calorias}
                    <span className="ml-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                      kcal
                    </span>
                  </span>
                </button>
              </Card>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-[16px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-primary px-6 py-5 text-white">
              <h2 className="pr-8 text-[18px] font-bold">{selected.nome}</h2>
              <p className="mt-1 text-[13px] opacity-70">
                {mealTypeLabels[selected.type]} ·{" "}
                {new Date(selected.savedAt).toLocaleDateString("pt-BR")}
              </p>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fechar"
                className="absolute right-4 top-4 rounded-full p-1 text-white/80 hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[calc(90vh-180px)] space-y-5 overflow-y-auto p-5">
              <div className="grid grid-cols-4 gap-2">
                <MacroBox value={`${selected.calorias}`} label="kcal" />
                <MacroBox value={`${selected.proteina}g`} label="Proteína" />
                <MacroBox value={`${selected.carbo}g`} label="Carbo" />
                <MacroBox value={`${selected.gordura}g`} label="Gordura" />
              </div>

              <div>
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                  Ingredientes
                </p>
                <Card className="divide-y divide-border p-0">
                  {selected.ingredientes.length === 0 ? (
                    <p className="p-4 text-[13px] text-[color:var(--color-muted-foreground)]">
                      Nenhum ingrediente.
                    </p>
                  ) : (
                    selected.ingredientes.map((i, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between px-4 py-3 text-[14px]"
                      >
                        <span className="text-foreground">{i.item}</span>
                        <span className="font-semibold text-[color:var(--color-muted-foreground)]">
                          {i.qtd}
                        </span>
                      </div>
                    ))
                  )}
                </Card>
              </div>

              <div>
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                  Modo de Preparo
                </p>
                <Card className="p-4">
                  <p
                    className="whitespace-pre-line text-[14px] text-foreground"
                    style={{ lineHeight: 1.7 }}
                  >
                    {selected.preparo || "—"}
                  </p>
                </Card>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border bg-white px-6 py-4">
              <Button variant="ghost" onClick={() => setSelected(null)}>
                Fechar
              </Button>
              <Button
                variant="danger"
                onClick={removeMeal}
                disabled={removing}
              >
                {removing ? "Removendo..." : "Remover receita"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function MacroBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[10px] bg-[color:var(--color-accent-faint)] px-2 py-3 text-center">
      <p className="text-[16px] font-extrabold text-accent">{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
        {label}
      </p>
    </div>
  );
}
