import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/UI";

export type AlternativeExercise = {
  id: string;
  nome: string;
  series: number;
  repeticoes: string;
  descanso_segundos: number;
  descricao: string | null;
  gif_url: string | null;
};

type Props = {
  open: boolean;
  grupo: string;
  currentName: string;
  excludeNames: string[];
  onClose: () => void;
  onSelect: (ex: AlternativeExercise) => void;
};

export function SubstitutionModal({
  open,
  grupo,
  currentName,
  excludeNames,
  onClose,
  onSelect,
}: Props) {
  const [list, setList] = useState<AlternativeExercise[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancel = false;
    setLoading(true);
    (async () => {
      const { data } = await supabase
        .from("exercicios")
        .select("id, nome, series, repeticoes, descanso_segundos, descricao, gif_url")
        .eq("grupo_muscular", grupo);
      if (cancel) return;
      const filtered = (data ?? []).filter(
        (e) => !excludeNames.includes(e.nome),
      );
      setList(filtered as AlternativeExercise[]);
      setLoading(false);
    })();
    return () => {
      cancel = true;
    };
  }, [open, grupo, excludeNames]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 sm:p-4"
      onClick={onClose}
    >
      <div
        className="md-modal-enter relative w-full sm:max-w-lg overflow-hidden bg-card shadow-2xl rounded-t-[28px] sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 rounded-full p-1 text-[#64748B] hover:bg-secondary"
        >
          <X size={20} />
        </button>

        <div className="px-6 pb-3 pt-6">
          <h2 className="text-[18px] font-bold" style={{ color: "#000000" }}>
            Substituir exercício
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: "#000000" }}>
            Escolha um exercício para substituir {currentName}
          </p>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 pb-6">
          {loading ? (
            <p className="py-8 text-center text-[13px]" style={{ color: "#000000" }}>
              Carregando...
            </p>
          ) : list.length === 0 ? (
            <p className="py-8 text-center text-[13px]" style={{ color: "#000000" }}>
              Não há mais exercícios disponíveis para substituição neste grupo.
            </p>
          ) : (
            <ul className="space-y-2">
              {list.map((ex) => (
                <li
                  key={ex.id}
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-white px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold" style={{ color: "#000000" }}>
                      {ex.nome}
                    </p>
                    <p className="text-[12px]" style={{ color: "#000000" }}>
                      {ex.series} séries × {ex.repeticoes} · Descanso:{" "}
                      {ex.descanso_segundos}s
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => onSelect(ex)}
                    style={{ height: 36 }}
                    className="!px-3 !text-[12px]"
                  >
                    Selecionar
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
