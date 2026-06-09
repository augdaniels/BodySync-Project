import { useApp } from "@/state/AppState";
import { CheckCircle2 } from "lucide-react";

export function ToastHost() {
  const { toasts } = useApp();
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bs-toast flex items-center gap-2 rounded-[10px] bg-accent px-4 py-3 text-white shadow-[0_4px_24px_rgba(13,43,85,0.18)]"
          style={{ minWidth: 240 }}
        >
          <CheckCircle2 size={18} />
          <span className="text-sm font-semibold">{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export function LoadingOverlay({ label = "Gerando refeição..." }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[rgba(13,43,85,0.6)] backdrop-blur-sm">
      <div className="bs-spinner" />
      <p className="text-sm font-medium text-white">{label}</p>
    </div>
  );
}
