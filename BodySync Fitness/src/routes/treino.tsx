import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppLayout, AppHeader, HeaderBadge } from "@/components/AppLayout";
import { SectionLabel } from "@/components/UI";
import { useApp, objetivoLabel, nivelLabel } from "@/state/AppState";
import { grupoLabels, type GrupoKey } from "@/data/exercises";
import { logMetric } from "@/lib/metrics";

const muscleImages: Record<GrupoKey, string> = {
  peito: "/muscle-icons/peito.png",
  costas: "/muscle-icons/costas.png",
  pernas: "/muscle-icons/pernas.png",
  ombros: "/muscle-icons/ombros.png",
  biceps: "/muscle-icons/biceps.png",
  triceps: "/muscle-icons/triceps.png",
  abdomen: "/muscle-icons/abdomen.png",
  fullbody: "/muscle-icons/fullbody.png",
};

export const Route = createFileRoute("/treino")({
  head: () => ({
    meta: [
      { title: "Treino — BodySync" },
      { name: "description", content: "Selecione o grupo muscular do dia." },
    ],
  }),
  component: TreinoPage,
});

const grupos: GrupoKey[] = [
  "peito",
  "costas",
  "pernas",
  "ombros",
  "biceps",
  "triceps",
  "abdomen",
  "fullbody",
];

function TreinoPage() {
  const { data, setCurrentGrupo, resetChecked } = useApp();
  const navigate = useNavigate();

  const open = (g: GrupoKey) => {
    void logMetric("treino", `grupo_selecionado: ${g}`);
    setCurrentGrupo(g);
    resetChecked();
    navigate({ to: "/ficha" });
  };

  return (
    <AppLayout>
      <AppHeader
        title={`Olá, ${data.nome || "atleta"}!`}
        subtitle={`Modo: ${objetivoLabel[data.objetivo]} · ${nivelLabel[data.nivel]} · Pronto para treinar?`}
        right={
          <>
            <HeaderBadge>{objetivoLabel[data.objetivo]}</HeaderBadge>
            <HeaderBadge>{nivelLabel[data.nivel]}</HeaderBadge>
          </>
        }
      />

      <section className="px-4 py-6 sm:px-8 sm:py-7">
        <SectionLabel>Selecione o grupo muscular</SectionLabel>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {grupos.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => open(key)}
              className="group flex flex-col items-center gap-3 rounded-[12px] border-[1.5px] border-border bg-card px-4 py-6 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_4px_20px_rgba(20,143,119,0.15)]"
            >
              <img
                src={muscleImages[key]}
                alt={grupoLabels[key]}
                width={64}
                height={64}
                style={{ width: 64, height: 64, objectFit: "contain", display: "block" }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <span className="text-[14px] font-semibold text-foreground">
                {grupoLabels[key]}
              </span>
            </button>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}
