import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

type Variant = "primary" | "outline" | "ghost" | "danger";

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; full?: boolean }
>(function Button({ variant = "primary", full, className = "", style, ...rest }, ref) {
  const base =
    "md-state-layer inline-flex items-center justify-center gap-2 md-label-large md-transition disabled:opacity-50 disabled:cursor-not-allowed select-none";

  const variantStyle: Record<Variant, React.CSSProperties> = {
    primary: { background: "#8A9E6A", color: "#0A0A0A", fontWeight: 700, border: "none" },
    outline: { background: "transparent", color: "#8A9E6A", border: "1.5px solid #8A9E6A" },
    ghost: { background: "#1E1E1E", color: "#B8B09A", border: "1px solid #2A2A2A" },
    danger: { background: "transparent", color: "#CF6679", border: "1.5px solid #CF6679" },
  };

  const padding = variant === "ghost" ? "px-4" : "px-6";
  return (
    <button
      ref={ref}
      style={{ height: 44, borderRadius: 100, ...variantStyle[variant], ...style }}
      className={`${base} ${padding} ${full ? "w-full" : ""} ${className}`}
      {...rest}
    />
  );
});

export function Input({
  icon,
  className = "",
  style,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }) {
  return (
    <div className="relative">
      {icon && (
        <span
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
          style={{ color: "#8A8070" }}
        >
          {icon}
        </span>
      )}
      <input
        className={`w-full md-body-large outline-none md-transition ${
          icon ? "pl-11 pr-4" : "px-4"
        } ${className}`}
        style={{
          height: 48,
          borderRadius: 10,
          background: "#1E1E1E",
          color: "#EDE5CC",
          border: "1.5px solid #333333",
          ...style,
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "#8A9E6A";
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = "#333333";
        }}
        {...rest}
      />
    </div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return (
    <label
      className="mb-1.5 block md-label-medium uppercase tracking-wide"
      style={{ color: "#8A8070" }}
    >
      {children}
    </label>
  );
}

export function Card({
  children,
  className = "",
  hover = false,
  style,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`md-transition ${hover ? "cursor-pointer" : ""} ${className}`}
      style={{
        background: "#141414",
        border: "1px solid #2A2A2A",
        borderRadius: 12,
        ...style,
      }}
      onMouseEnter={
        hover
          ? (e) => {
              e.currentTarget.style.background = "#1A1A1A";
              e.currentTarget.style.borderColor = "#8A9E6A";
            }
          : undefined
      }
      onMouseLeave={
        hover
          ? (e) => {
              e.currentTarget.style.background = "#141414";
              e.currentTarget.style.borderColor = "#2A2A2A";
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}

export function Pill({
  active,
  children,
  className = "",
  style,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={`md-state-layer md-label-large md-transition ${className}`}
      style={{
        height: 32,
        borderRadius: 16,
        padding: "0 16px",
        background: active ? "#1A2214" : "transparent",
        color: active ? "#8A9E6A" : "#8A8070",
        border: active ? "1px solid #8A9E6A" : "1px solid #333333",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p
      className="mb-3 md-label-medium uppercase"
      style={{ color: "#8A8070", letterSpacing: "0.6px" }}
    >
      {children}
    </p>
  );
}
