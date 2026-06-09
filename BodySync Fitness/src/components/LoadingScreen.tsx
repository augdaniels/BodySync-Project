import { Loader2 } from "lucide-react";

export function LoadingScreen() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center"
      style={{ background: "#0A0A0A" }}
    >
      <img
        src="/logo-bodysync.png"
        alt="BodySync"
        style={{ width: "160px", height: "auto", objectFit: "contain", marginBottom: "24px", mixBlendMode: "screen" }}
      />
      <Loader2 size={28} className="animate-spin" style={{ color: "#8A9E6A" }} />
      <p style={{ color: "#8A8070", fontSize: 14, marginTop: 12 }}>Carregando...</p>
    </div>
  );
}
