import { Link, useLocation } from "@tanstack/react-router";
import { Dumbbell, Utensils, User } from "lucide-react";

const items = [
  { to: "/treino", label: "Treino", icon: Dumbbell },
  { to: "/alimentacao", label: "Alimentação", icon: Utensils },
  { to: "/perfil", label: "Perfil", icon: User },
] as const;

export function BottomNav() {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 flex items-stretch justify-around sm:hidden"
      style={{
        height: 72,
        background: "#0D0D0D",
        borderTop: "1px solid #2A2A2A",
        zIndex: 100,
        paddingTop: 8,
        paddingBottom: 12,
      }}
      aria-label="Navegação principal"
    >
      {items.map((item) => {
        const active = location.pathname.startsWith(item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-1 flex-col items-center justify-start gap-1 md-transition"
            style={{
              color: active ? "#8A9E6A" : "#8A8070",
              fontWeight: active ? 700 : 500,
            }}
          >
            <Icon size={22} />
            <span className="md-label-medium" style={{ fontSize: 12 }}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
