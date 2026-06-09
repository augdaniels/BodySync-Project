import { ChevronLeft } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import { logMetric } from "@/lib/metrics";

export function BackButton({
  label = "Voltar",
  tela,
  variant = "dark",
  to,
}: {
  label?: string;
  tela: string;
  variant?: "dark" | "light";
  /** Optional explicit destination; defaults to history.back(). */
  to?: string;
}) {
  const router = useRouter();
  const color =
    variant === "dark"
      ? "text-white/70 hover:text-white"
      : "text-[#64748B] hover:text-foreground";

  const onClick = () => {
    void logMetric(tela, "botao_voltar");
    if (to) {
      router.navigate({ to });
    } else if (typeof window !== "undefined" && window.history.length > 1) {
      window.history.back();
    } else {
      router.navigate({ to: "/login" });
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 text-[13px] font-medium transition-colors ${color}`}
    >
      <ChevronLeft size={20} />
      {label}
    </button>
  );
}
