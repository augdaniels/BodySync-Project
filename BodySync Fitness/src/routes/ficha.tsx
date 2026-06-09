import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Dumbbell, Eye, RefreshCw, X } from "lucide-react";
import { AppLayout, AppHeader, HeaderBadge } from "@/components/AppLayout";
import { Button, Card } from "@/components/UI";
import { BackButton } from "@/components/BackButton";
import { DifficultyModal } from "@/components/DifficultyModal";
import { SubstitutionModal, type AlternativeExercise } from "@/components/SubstitutionModal";
import { useApp, objetivoLabel, nivelLabel } from "@/state/AppState";
import { exerciseDB, grupoLabels } from "@/data/exercises";
import { supabase } from "@/integrations/supabase/client";
import { logMetric } from "@/lib/metrics";

export const Route = createFileRoute("/ficha")({
  head: () => ({
    meta: [{ title: "Ficha do dia — BodySync" }, { name: "description", content: "Sua ficha de treino do dia." }],
  }),
  component: FichaPage,
});

type FichaExercise = {
  id: string | null;
  nome: string;
  series: number;
  reps: string;
  descanso: number;
  dica: string;
  substituido: boolean;
  gifUrl: string | null;
};

const gifMap: Record<string, string> = {
  // PEITO
  "Supino Reto com Barra": "https://www.gifdotreino.com/Exercicios/Peitoral/Supino%20Reto.gif",
  "Crucifixo com Halteres": "https://www.gifdotreino.com/Exercicios/Peitoral/Supino%20Reto.gif",
  "Supino Inclinado": "https://www.gifdotreino.com/Exercicios/Peitoral/Supino%20Inclinado%20com%20Halteres.gif",
  "Peck Deck": "https://www.gifdotreino.com/Exercicios/Peitoral/Voador%20no%20pec%20deck.gif",
  "Flexão de Braço": "https://www.gifdotreino.com/Exercicios/Calistenia/Flex%C3%A3o.gif",
  "Supino Declinado": "https://www.gifdotreino.com/Exercicios/Peitoral/Supino%20Declinado%20com%20Halteres.gif",
  "Crossover na Polia": "https://www.gifdotreino.com/Exercicios/Peitoral/Cross%20over%20polia%20Alta.gif",
  "Flexão Diamante": "https://www.gifdotreino.com/Exercicios/Calistenia/Flex%C3%A3o%20diamante.gif",
  "Pullover com Halter": "https://www.gifdotreino.com/Exercicios/Peitoral/Pullover%20com%20haltere.gif",
  "Supino com Halteres": "https://www.gifdotreino.com/Exercicios/Peitoral/Supino%20com%20Halteres.gif",
  // COSTAS
  "Remada Curvada": "https://www.gifdotreino.com/Exercicios/Costas/Remada%20Curvada%20com%20Barra.gif",
  "Puxada Frontal": "https://www.gifdotreino.com/Exercicios/Costas/Puxada%20Alta.gif",
  "Remada Unilateral": "https://www.gifdotreino.com/Exercicios/Costas/Remada%20Unilateral%20com%20Cabo.gif",
  "Hiperextensão Lombar": "https://www.gifdotreino.com/Exercicios/Eretor%20Lombar/Hiperextens%C3%A3o.gif",
  "Barra Fixa": "https://www.gifdotreino.com/Exercicios/Costas/Barra%20fixa.gif",
  "Remada Cavalinho": "https://www.gifdotreino.com/Exercicios/Costas/Remada%20Curvada%20Inclinada%20com%20Barra.gif",
  "Remada Serrote": "https://www.gifdotreino.com/Exercicios/Costas/Serrote.gif",
  "Face Pull": "https://www.gifdotreino.com/Exercicios/Trap%C3%A9zio/Face%20Pull.gif",
  "Levantamento Terra": "https://www.gifdotreino.com/Exercicios/Costas/Levantamento%20Terra.gif",
  // PERNAS
  "Agachamento Livre": "https://www.gifdotreino.com/Exercicios/Pernas/Agachamento%20Barra.gif",
  "Leg Press 45°": "https://www.gifdotreino.com/Exercicios/Pernas/Leg%20Press.gif",
  "Cadeira Extensora": "https://www.gifdotreino.com/Exercicios/Pernas/Cadeira%20extensora.gif",
  "Cadeira Flexora": "https://www.gifdotreino.com/Exercicios/Pernas/Cadeira%20flexora.gif",
  "Panturrilha em Pé": "https://www.gifdotreino.com/Exercicios/Calistenia/Eleva%C3%A7%C3%A3o%20de%20panturrilha%20em%20p%C3%A9.gif",
  "Avanço com Halteres": "https://www.gifdotreino.com/Exercicios/Pernas/Avan%C3%A7o%20com%20Halteres.gif",
  "Stiff": "https://www.gifdotreino.com/Exercicios/Pernas/Stiff%20com%20barra.gif",
  "Agachamento Sumô": "https://www.gifdotreino.com/Exercicios/Pernas/Agachamento%20Sum%C3%B4%20com%20Halteres.gif",
  "Mesa Flexora": "https://www.gifdotreino.com/Exercicios/Pernas/Mesa%20flexora.gif",
  // GLÚTEOS
  "Elevação Pélvica com Barra":
    "https://www.gifdotreino.com/Exercicios/Gl%C3%BAteos/Eleva%C3%A7%C3%A3o%20P%C3%A9lvica%20Com%20Barra.gif",
  "Kickback no Cabo": "https://www.gifdotreino.com/Exercicios/Gl%C3%BAteos/Gluteos%20Coice%20nilateral%20Polia%20Baixa.gif",
  "Abdução de Quadril na Máquina":
    "https://www.gifdotreino.com/Exercicios/Gl%C3%BAteos/M%C3%A1quina%20de%20Abdu%C3%A7%C3%A3o%20de%20Quadril.gif",
  "Agachamento Búlgaro": "https://www.gifdotreino.com/Exercicios/Calistenia/Agachamento%20B%C3%BAlgaro%20Calistenia.gif",
  // OMBROS
  "Desenvolvimento com Halteres": "https://www.gifdotreino.com/Exercicios/Ombros/Desenvolvimento%20de%20Ombro%20no%20Banco%20com%20Halteres.gif",
  "Elevação Lateral": "https://www.gifdotreino.com/Exercicios/Ombros/Eleva%C3%A7%C3%A3o%20lateral%20de%20bra%C3%A7os%20com%20halteres.gif",
  "Elevação Frontal": "https://www.gifdotreino.com/Exercicios/Ombros/Eleva%C3%A7%C3%A3o%20frontal%20com%20dois%20bra%C3%A7os%20com%20halteres.gif",
  "Remada Alta": "https://www.gifdotreino.com/Exercicios/Ombros/Remada%20Alta%20(1).gif",
  "Encolhimento de Ombros": "https://www.gifdotreino.com/Exercicios/Trap%C3%A9zio/Encolhimento%20com%20Halteres.gif",
  "Arnold Press": "https://www.gifdotreino.com/Exercicios/Ombros/Desenvolvimento%20Arnold.gif",
  "Desenvolvimento Militar": "https://www.gifdotreino.com/Exercicios/Ombros/Desenvolvimento%20militar%20com%20barra.gif",
  "Elevação Lateral na Polia":
    "https://www.gifdotreino.com/Exercicios/Ombros/Eleva%C3%A7%C3%A3o%20lateral%20cruzada%20no%20crossover.gif",
  // BÍCEPS
  "Rosca Direta com Barra": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20Direta%20com%20Barra.gif",
  "Rosca Martelo": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20martelo.gif",
  "Rosca Concentrada": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20concentrada.gif",
  "Rosca Scott": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20Scott%20com%20Alavanca.gif",
  "Rosca Alternada com Halteres":
    "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20alternada%20com%20halteres%20sentado.gif",
  "Rosca 21": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%2021.gif",
  "Rosca no Cabo": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20no%20Cabo.gif",
  "Rosca Inversa": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20Inversa%20com%20Halteres.gif",
  "Rosca com Barra W": "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20Scott%20com%20Barra%20W.gif",
  "Rosca Inclinado com Halteres":
    "https://www.gifdotreino.com/Exercicios/B%C3%ADceps/Rosca%20Banco%20Inclinado.gif",
  // TRÍCEPS
  "Tríceps Testa": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Tr%C3%ADceps%20Testa%20com%20Barra%20Pegada%20Invertida.gif",
  "Tríceps Corda na Polia": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Tr%C3%ADceps%20pulley%20corda.gif",
  "Mergulho no Banco": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Tr%C3%ADceps%20no%20Banco.gif",
  "Extensão Unilateral": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Extens%C3%A3o%20de%20tr%C3%ADceps%20com%20um%20bra%C3%A7o.gif",
  "Tríceps Francês": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Tr%C3%ADceps%20Franc%C3%AAs%20com%20Halter%20Bilateral.gif",
  "Tríceps Kickback": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Tr%C3%ADceps%20Coice%20com%20Cabo.gif",
  "Mergulho entre Bancos": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Mergulho%20entre%20Bancos.gif",
  "Tríceps na Polia Alta": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Tr%C3%ADceps%20Pulley%20barra%20V.gif",
  "Supino Fechado": "https://www.gifdotreino.com/Exercicios/Tr%C3%ADceps/Supino%20Fechado.gif",
  // ABDÔMEN
  "Abdominal Crunch": "https://www.gifdotreino.com/Exercicios/Abdomen/Abdominal%20Crunch.gif",
  "Prancha": "https://www.gifdotreino.com/Exercicios/Abdomen/Prancha.gif",
  "Abdominal Bicicleta": "https://www.gifdotreino.com/Exercicios/Abdomen/Abdominal%20Bicicleta.gif",
  "Elevação de Pernas": "https://www.gifdotreino.com/Exercicios/Abdomen/Eleva%C3%A7%C3%A3o%20de%20Pernas.gif",
  "Russian Twist": "https://www.gifdotreino.com/Exercicios/Abdomen/Russian%20Twist.gif",
  "Abdominal com Roda": "https://www.gifdotreino.com/Exercicios/Abdomen/Abdominal%20com%20Roda.gif",
  "Prancha Lateral": "https://www.gifdotreino.com/Exercicios/Abdomen/Prancha%20Lateral.gif",
  "Crunch Oblíquo": "https://www.gifdotreino.com/Exercicios/Abdomen/Crunch%20Obl%C3%ADquo.gif",
  // FULL BODY
  "Burpee": "https://www.gifdotreino.com/Exercicios/Crossfit/Burpees.gif",
  "Agachamento com Salto": "https://www.gifdotreino.com/Exercicios/Calistenia/Agachamento%20com%20Salto.gif",
  "Mountain Climber": "https://www.gifdotreino.com/Exercicios/Funcional%20e%20HIT/Escalador%20de%20Montanha.gif",
  "Swing com Kettlebell": "https://www.gifdotreino.com/Exercicios/Funcional/Swing%20com%20Kettlebell.gif",
  "Box Jump": "https://www.gifdotreino.com/Exercicios/Crossfit/Salto%20na%20Caixa.gif",
};

function DemoModal({ exercise, onClose }: { exercise: FichaExercise | null; onClose: () => void }) {
  const gifUrl = exercise ? (gifMap[exercise.nome] ?? null) : null;

  useEffect(() => {
    if (!exercise) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [exercise, onClose]);

  if (!exercise) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4"
      style={{ background: "rgba(0,0,0,0.75)" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="md-modal-enter w-full sm:max-w-[480px] overflow-hidden bg-card rounded-t-[28px] sm:rounded-[28px]"
        style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}
      >
        {/* Header */}
        <div
          style={{
            background: "#0D2B55",
            padding: "16px 20px",
            position: "relative",
          }}
        >
          <p style={{ color: "#fff", fontSize: 18, fontWeight: 700, paddingRight: 32 }}>{exercise.nome}</p>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, marginTop: 2 }}>
            {exercise.series} séries × {exercise.reps} · Descanso: {exercise.descanso}s
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              background: "transparent",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 20 }}>
          {gifUrl ? (
            <div>
              <img
                src={gifUrl}
                alt={`Demonstração: ${exercise.nome}`}
                style={{
                  width: "100%",
                  maxHeight: 320,
                  objectFit: "contain",
                  borderRadius: 8,
                  display: "block",
                }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <div
                style={{
                  display: "none",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 200,
                  gap: 8,
                }}
              >
                <Dumbbell size={40} style={{ color: "#64748B" }} />
                <span style={{ color: "#64748B", fontSize: 14, textAlign: "center" }}>
                  Demonstração não disponível.
                </span>
              </div>
              <p
                style={{
                  fontSize: 10,
                  color: "#94a3b8",
                  textAlign: "right",
                  marginTop: 6,
                }}
              >
                Fonte: gifdotreino.com
              </p>
            </div>
          ) : (
            <div
              style={{
                height: 280,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Dumbbell size={40} style={{ color: "#64748B" }} />
              <span
                style={{
                  color: "#64748B",
                  fontSize: 14,
                  textAlign: "center",
                }}
              >
                Demonstração não encontrada.
              </span>
              <span
                style={{
                  color: "#94a3b8",
                  fontSize: 12,
                  textAlign: "center",
                  maxWidth: 280,
                }}
              >
                Consulte um professor para a execução correta.
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "0 20px 20px" }}>
          {exercise.dica && (
            <p
              style={{
                color: "#64748B",
                fontSize: 13,
                lineHeight: 1.6,
                marginBottom: 16,
              }}
            >
              {exercise.dica}
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            style={{
              width: "100%",
              padding: "10px 16px",
              borderRadius: 8,
              border: "1.5px solid #cbd5e1",
              background: "#fff",
              color: "#0D2B55",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

function FichaPage() {
  const navigate = useNavigate();
  const { data, session, currentGrupo, checked, toggleChecked, pushToast, resetChecked, refreshTreinos } = useApp();

  const grupo = currentGrupo ?? "peito";
  const fallback = exerciseDB[grupo];
  const [exercises, setExercises] = useState<FichaExercise[]>(
    fallback.map((e) => ({
      id: null,
      nome: e.nome,
      series: e.series,
      reps: e.reps,
      descanso: e.descanso,
      dica: e.dica,
      substituido: false,
      gifUrl: null,
    })),
  );
  const [ratingOpen, setRatingOpen] = useState(false);
  const [doneCountSnapshot, setDoneCountSnapshot] = useState(0);
  const [subModalIndex, setSubModalIndex] = useState<number | null>(null);
  const [demoIndex, setDemoIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      const userId = session?.user?.id;

      const loadSubstitutedSet = async (exIds: string[]) => {
        if (!userId || exIds.length === 0) return new Set<string>();
        const { data: subs } = await supabase
          .from("substituicoes_exercicios")
          .select("exercicio_substituto_id")
          .eq("usuario_id", userId)
          .eq("grupo_muscular", grupo)
          .in("exercicio_substituto_id", exIds);
        return new Set((subs ?? []).map((s) => s.exercicio_substituto_id).filter((v): v is string => !!v));
      };

      const setFromRows = (
        ordered: Array<{
          id: string;
          nome: string;
          series: number | string;
          repeticoes: string;
          descanso_segundos: number | string;
          descricao: string | null;
          gif_url: string | null;
        }>,
        substitutedIds: Set<string>,
      ) => {
        setExercises(
          ordered.map((r) => ({
            id: r.id,
            nome: r.nome,
            series: Number(r.series) || 3,
            reps: r.repeticoes,
            descanso: Number(r.descanso_segundos) || 60,
            dica: r.descricao ?? "",
            substituido: substitutedIds.has(r.id),
            gifUrl: r.gif_url ?? null,
          })),
        );
      };

      // STEP 1: try user's personalized ficha
      if (userId) {
        const { data: fu } = await supabase
          .from("ficha_usuario")
          .select("exercicio_id, posicao")
          .eq("usuario_id", userId)
          .eq("grupo_muscular", grupo)
          .order("posicao", { ascending: true });
        if (cancel) return;

        if (fu && fu.length === 5) {
          const ids = fu.map((r) => r.exercicio_id);
          const { data: exs } = await supabase
            .from("exercicios")
            .select("id, nome, series, repeticoes, descanso_segundos, descricao, gif_url")
            .in("id", ids);
          if (cancel) return;
          const byId = new Map((exs ?? []).map((e) => [e.id, e]));
          const ordered = fu.map((r) => byId.get(r.exercicio_id)).filter((v): v is NonNullable<typeof v> => !!v);
          if (ordered.length === 5) {
            const substituted = await loadSubstitutedSet(ordered.map((e) => e.id));
            if (cancel) return;
            setFromRows(ordered, substituted);
            return;
          }
        }
      }

      // STEP 2: defaults
      const { data: rows } = await supabase
        .from("exercicios")
        .select("id, nome, series, repeticoes, descanso_segundos, descricao, gif_url")
        .eq("grupo_muscular", grupo)
        .order("nome")
        .limit(5);
      if (cancel) return;

      if (rows && rows.length > 0) {
        if (userId && rows.length === 5) {
          await supabase.from("ficha_usuario").upsert(
            rows.map((r, i) => ({
              usuario_id: userId,
              grupo_muscular: grupo,
              exercicio_id: r.id,
              posicao: i + 1,
            })),
            { onConflict: "usuario_id,grupo_muscular,posicao" },
          );
        }
        const substituted = await loadSubstitutedSet(rows.map((r) => r.id));
        if (cancel) return;
        setFromRows(rows, substituted);
      } else {
        setExercises(
          fallback.map((e) => ({
            id: null,
            nome: e.nome,
            series: e.series,
            reps: e.reps,
            descanso: e.descanso,
            dica: e.dica,
            substituido: false,
            gifUrl: null,
          })),
        );
      }
    })();
    return () => {
      cancel = true;
    };
  }, [grupo, fallback, session?.user?.id]);

  const doneCount = exercises.filter((_, i) => checked[`${grupo}-${i}`]).length;
  const pct = exercises.length ? (doneCount / exercises.length) * 100 : 0;

  const onToggle = (key: string) => {
    toggleChecked(key);
    void logMetric("ficha", "exercicio_marcado");
  };

  const handleSubstitute = async (alt: AlternativeExercise) => {
    if (subModalIndex === null || !session?.user) return;
    const idx = subModalIndex;
    const original = exercises[idx];

    // Compute days with original sheet
    let dias = 0;
    const { data: first } = await supabase
      .from("treinos_concluidos")
      .select("data_conclusao")
      .eq("usuario_id", session.user.id)
      .eq("grupo_muscular", grupo)
      .order("data_conclusao", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (first?.data_conclusao) {
      const diffMs = Date.now() - new Date(first.data_conclusao).getTime();
      dias = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    }

    const { error } = await supabase.from("substituicoes_exercicios").insert({
      usuario_id: session.user.id,
      grupo_muscular: grupo,
      exercicio_original_id: original.id,
      exercicio_original_nome: original.nome,
      exercicio_substituto_id: alt.id,
      exercicio_substituto_nome: alt.nome,
      dias_com_ficha_original: dias,
    });
    if (error) {
      pushToast("Erro ao substituir exercício");
      return;
    }

    // Persist to user's ficha at the correct position
    const posicao = idx + 1;
    const { error: fuError } = await supabase.from("ficha_usuario").upsert(
      {
        usuario_id: session.user.id,
        grupo_muscular: grupo,
        exercicio_id: alt.id,
        posicao,
        atualizado_em: new Date().toISOString(),
      },
      { onConflict: "usuario_id,grupo_muscular,posicao" },
    );
    if (fuError) {
      pushToast("Erro ao salvar na sua ficha");
      return;
    }

    setExercises((prev) =>
      prev.map((e, i) =>
        i === idx
          ? {
              id: alt.id,
              nome: alt.nome,
              series: Number(alt.series) || 3,
              reps: alt.repeticoes,
              descanso: Number(alt.descanso_segundos) || 60,
              dica: alt.descricao ?? "",
              substituido: true,
              gifUrl: alt.gif_url ?? null,
            }
          : e,
      ),
    );
    setSubModalIndex(null);
    pushToast("Exercício substituído e salvo na sua ficha!");
    void logMetric("ficha", `substituicao_exercicio: ${grupo}`);
  };

  const finish = async () => {
    if (!session?.user) return;
    setDoneCountSnapshot(doneCount);
    const { error } = await supabase.from("treinos_concluidos").insert({
      usuario_id: session.user.id,
      grupo_muscular: grupo,
      exercicios_concluidos: doneCount,
    });
    if (error) {
      pushToast("Erro ao salvar treino");
      return;
    }
    void logMetric("ficha", "concluir_treino");
    await refreshTreinos();
    setRatingOpen(true);
  };

  const closeRating = () => {
    setRatingOpen(false);
    pushToast(`Treino concluído! ${doneCountSnapshot}/${exercises.length}`);
    resetChecked();
    navigate({ to: "/treino" });
  };

  const currentSubExercise = subModalIndex !== null ? exercises[subModalIndex] : null;
  const currentDemoExercise = demoIndex !== null ? exercises[demoIndex] : null;

  return (
    <AppLayout>
      <AppHeader
        back={<BackButton label="Voltar para Treino" tela="ficha" to="/treino" />}
        title={`Treino de ${grupoLabels[grupo]}`}
        subtitle={`${exercises.length} exercícios · ${objetivoLabel[data.objetivo]} · ${nivelLabel[data.nivel]}`}
        right={<HeaderBadge>{grupoLabels[grupo]}</HeaderBadge>}
      />

      <section className="space-y-5 px-4 py-5 sm:px-8 sm:py-7 pb-32 sm:pb-7">
        <Card className="flex items-center gap-4 px-5 py-3.5">
          <div className="flex-1 overflow-hidden rounded-full bg-secondary" style={{ height: 8 }}>
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[13px] font-bold text-accent">
            {doneCount}/{exercises.length} feitos
          </span>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {exercises.map((ex, i) => {
            const key = `${grupo}-${i}`;
            const done = !!checked[key];
            return (
              <div
                key={key}
                className={`relative overflow-hidden rounded-[12px] border-[1.5px] bg-white shadow-card transition-colors ${
                  done ? "border-accent" : "border-border"
                }`}
                style={{ padding: 16 }}
              >

                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggle(key)}
                    aria-label="Marcar exercício"
                    className={`mt-0.5 flex shrink-0 items-center justify-center rounded-[6px] border-2 transition-colors ${
                      done ? "border-accent bg-accent text-white" : "border-[#333333] bg-white"
                    }`}
                    style={{ width: 22, height: 22 }}
                  >
                    {done && <Check size={14} strokeWidth={3} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px] font-bold" style={{ color: "#000000" }}>
                        {ex.nome}
                      </p>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDemoIndex(i)}
                          className="inline-flex items-center gap-1 rounded-md bg-transparent px-2 py-1 text-[12px] font-medium transition-colors hover:text-[#000000]"
                          style={{ color: "#000000" }}
                        >
                          <Eye size={16} />
                          Ver execução
                        </button>
                        <button
                          type="button"
                          onClick={() => setSubModalIndex(i)}
                          className="inline-flex items-center gap-1 rounded-md bg-transparent px-2 py-1 text-[12px] font-medium transition-colors hover:text-[#000000]"
                          style={{ color: "#000000" }}
                        >
                          <RefreshCw size={16} />
                          Substituir
                        </button>
                      </div>
                    </div>
                    {ex.substituido && (
                      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}>
                        <span
                          style={{
                            background: "#EAF6F3",
                            color: "#148F77",
                            border: "1px solid #148F77",
                            borderRadius: 20,
                            padding: "2px 10px",
                            fontSize: 11,
                            fontWeight: 600,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Check size={10} />
                          Substituído
                        </span>
                      </div>
                    )}
                    <p className="text-[12px]" style={{ color: "#000000" }}>
                      {ex.series} séries × {ex.reps} · Descanso: {ex.descanso}s
                    </p>
                    {ex.dica && (
                      <p className="mt-1 text-[12px]" style={{ color: "#000000" }}>
                        {ex.dica}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden sm:block">
          <Button full onClick={finish} style={{ height: 52 }}>
            <Check size={18} />
            Concluir Treino
          </Button>
        </div>
        <div className="sm:hidden fixed left-4 right-4" style={{ bottom: 96, zIndex: 90 }}>
          <Button full onClick={finish} style={{ height: 52, boxShadow: "0 8px 24px rgba(20,143,119,0.35)" }}>
            <Check size={18} />
            Concluir Treino
          </Button>
        </div>
      </section>

      <SubstitutionModal
        open={subModalIndex !== null}
        grupo={grupo}
        currentName={currentSubExercise?.nome ?? ""}
        excludeNames={exercises.map((e) => e.nome)}
        onClose={() => setSubModalIndex(null)}
        onSelect={handleSubstitute}
      />

      <DemoModal exercise={currentDemoExercise} onClose={() => setDemoIndex(null)} />

      <DifficultyModal open={ratingOpen} tarefa="treino" onClose={closeRating} />
    </AppLayout>
  );
}
