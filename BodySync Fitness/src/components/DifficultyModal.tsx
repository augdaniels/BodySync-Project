import { useState } from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/UI";
import { supabase } from "@/integrations/supabase/client";

const labels: Record<number, string> = {
  1: "Muito difícil",
  2: "Difícil",
  3: "Neutro",
  4: "Fácil",
  5: "Muito fácil",
};

export function DifficultyModal({
  open,
  tarefa,
  onClose,
}: {
  open: boolean;
  tarefa: "treino" | "refeicao";
  onClose: () => void;
}) {
  const [nota, setNota] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const confirmar = async () => {
    if (nota < 1) return;
    setSaving(true);
    try {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (uid) {
        await supabase.from("avaliacoes_tarefa").insert({
          usuario_id: uid,
          tarefa,
          nota,
        });
      }
    } finally {
      setSaving(false);
      setNota(0);
      onClose();
    }
  };

  const skip = () => {
    setNota(0);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-4"
      style={{ background: "rgba(13,43,85,0.6)" }}
    >
      <div
        className="md-modal-enter w-full sm:max-w-[440px] bg-card p-6 sm:p-7 rounded-t-[28px] sm:rounded-[28px]"
      >
        <div className="mb-1 flex items-start justify-between">
          <h3 className="md-title-large text-foreground">
            Como foi essa tarefa para você?
          </h3>
          <button
            type="button"
            onClick={skip}
            className="text-[color:var(--md-on-surface-variant)] hover:text-foreground"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>
        <p className="md-body-medium text-[color:var(--md-on-surface-variant)]">
          Sua avaliação nos ajuda a melhorar o app.
        </p>

        <div className="my-6 flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => {
            const active = nota >= n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setNota(n)}
                className="p-1 md-transition hover:scale-110"
                aria-label={`Nota ${n}`}
              >
                <Star
                  size={32}
                  className={active ? "text-accent" : "text-border"}
                  fill={active ? "currentColor" : "none"}
                />
              </button>
            );
          })}
        </div>

        <p className="mb-5 text-center md-body-medium font-medium text-foreground" style={{ minHeight: 18 }}>
          {nota > 0 ? labels[nota] : "Toque em uma estrela"}
        </p>

        <div className="flex gap-3">
          <Button variant="outline" full onClick={skip} disabled={saving}>
            Pular
          </Button>
          <Button full onClick={confirmar} disabled={saving || nota < 1}>
            Confirmar
          </Button>
        </div>
      </div>
    </div>
  );
}
