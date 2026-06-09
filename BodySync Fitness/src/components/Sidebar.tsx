import { Link, useLocation } from "@tanstack/react-router";
import { Dumbbell, Utensils, User } from "lucide-react";
import { useApp, objetivoLabel, nivelLabel } from "@/state/AppState";

const navItems = [
  { to: "/treino", label: "Treino", icon: Dumbbell },
  { to: "/alimentacao", label: "Alimentação", icon: Utensils },
  { to: "/perfil", label: "Perfil", icon: User },
] as const;

export function Sidebar() {
  const { data } = useApp();
  const location = useLocation();

  return (
    <aside
      className="hidden sm:flex flex-col sm:w-[72px] lg:w-[240px]"
      style={{
        minHeight: "100vh",
        background: "#0D0D0D",
        borderRight: "1px solid #2A2A2A",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-center"
        style={{ padding: "24px 16px", borderBottom: "1px solid #2A2A2A" }}
      >
        <img
          src="/logo-bodysync.png"
          alt="BodySync"
          className="hidden lg:block"
          style={{ width: "120px", height: "auto", objectFit: "contain", mixBlendMode: "screen" }}
        />
        <img
          src="/logo-bodysync.png"
          alt="BodySync"
          className="lg:hidden"
          style={{ width: "36px", height: "auto", objectFit: "contain", mixBlendMode: "screen" }}
        />
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 px-2 py-4 lg:px-3">
        {navItems.map((item) => {
          const active = location.pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              title={item.label}
              className="group relative flex items-center justify-center lg:justify-start gap-3 md-label-large md-transition"
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                background: active ? "#1A2214" : "transparent",
                color: active ? "#8A9E6A" : "#8A8070",
                borderLeft: active ? "3px solid #8A9E6A" : "3px solid transparent",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.background = "#1E1E1E";
                  e.currentTarget.style.color = "#EDE5CC";
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "#8A8070";
                }
              }}
            >
              <Icon size={20} className="shrink-0" />
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div
        className="flex items-center justify-center lg:justify-start gap-3 px-3 lg:px-5 py-4"
        style={{ borderTop: "1px solid #2A2A2A" }}
      >
        {data.avatarUrl ? (
          <img
            src={data.avatarUrl}
            alt="Foto de perfil"
            className="shrink-0"
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid #8A9E6A",
            }}
          />
        ) : (
          <div
            className="flex items-center justify-center rounded-full shrink-0"
            style={{ width: 36, height: 36, background: "#1A2214", border: "2px solid #8A9E6A" }}
          >
            <User size={16} style={{ color: "#8A9E6A" }} />
          </div>
        )}
        <div className="hidden lg:block min-w-0 flex-1">
          <p className="truncate md-title-small" style={{ color: "#EDE5CC" }}>
            {data.nome || "Usuário"}
          </p>
          <p className="truncate md-label-small" style={{ color: "#8A8070" }}>
            {objetivoLabel[data.objetivo]} · {nivelLabel[data.nivel]}
          </p>
        </div>
      </div>
    </aside>
  );
}
