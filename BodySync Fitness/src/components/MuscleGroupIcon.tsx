import type { GrupoKey } from "@/data/exercises";

interface MuscleGroupIconProps {
  group: GrupoKey;
  size?: number;
  color?: string;
}

export function MuscleGroupIcon({
  group,
  size = 48,
  color = "currentColor",
}: MuscleGroupIconProps) {
  const icons: Record<GrupoKey, React.ReactNode> = {
    peito: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Pectorals — two chest arcs with center line */}
        <path d="M24 32 C13 30 7 23 8 16 C9 10 14 8 19 11 L24 14" />
        <path d="M24 32 C35 30 41 23 40 16 C39 10 34 8 29 11 L24 14" />
        <line x1="24" y1="14" x2="24" y2="32" />
        <path d="M8 16 C8 12 11 9 14 9" />
        <path d="M40 16 C40 12 37 9 34 9" />
      </svg>
    ),
    costas: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Back — trapezius + lats outline with spine */}
        <path d="M12 8 L24 6 L36 8 L38 16 L34 20 L38 28 L36 40 L24 42 L12 40 L10 28 L14 20 L10 16 Z" />
        <line x1="24" y1="6" x2="24" y2="42" />
        <line x1="10" y1="18" x2="38" y2="18" />
        <line x1="10" y1="28" x2="38" y2="28" />
      </svg>
    ),
    pernas: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Legs — two thigh/leg silhouettes */}
        <path d="M14 6 L20 6 L22 24 L20 42 L14 42 L12 24 Z" />
        <path d="M34 6 L28 6 L26 24 L28 42 L34 42 L36 24 Z" />
        <line x1="14" y1="6" x2="34" y2="6" />
        <line x1="22" y1="24" x2="26" y2="24" />
        <path d="M12 20 C10 22 10 26 12 28" />
        <path d="M36 20 C38 22 38 26 36 28" />
      </svg>
    ),
    ombros: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Shoulders — three deltoid heads */}
        <path d="M24 14 C24 14 14 12 10 18 C8 22 10 28 14 28" />
        <path d="M24 14 C24 14 34 12 38 18 C40 22 38 28 34 28" />
        <path d="M14 28 C16 34 20 36 24 36 C28 36 32 34 34 28" />
        <path d="M18 10 C20 7 24 6 28 10" />
        <line x1="24" y1="6" x2="24" y2="14" />
      </svg>
    ),
    biceps: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Bicep — flexed arm silhouette */}
        <path d="M14 38 L14 30 C14 24 16 20 20 18" />
        <path d="M20 18 C22 10 28 8 32 12 C36 16 36 22 30 24" />
        <path d="M30 24 C26 26 22 28 20 32 L18 38" />
        <line x1="14" y1="38" x2="18" y2="38" />
        <path d="M20 18 C18 14 16 10 18 8" />
      </svg>
    ),
    triceps: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Tricep — back of arm, three heads */}
        <path d="M16 10 C12 14 12 22 16 28 L18 38" />
        <path d="M32 10 C36 14 36 22 32 28 L30 38" />
        <path d="M16 10 C18 6 22 5 24 5 C26 5 30 6 32 10" />
        <path d="M16 28 C18 32 20 34 24 34 C28 34 30 32 32 28" />
        <line x1="18" y1="38" x2="30" y2="38" />
        <path d="M20 5 C20 8 22 10 24 10 C26 10 28 8 28 5" />
      </svg>
    ),
    abdomen: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Abs — six-pack grid with torso outline */}
        <path d="M16 6 C12 8 10 12 10 16 L10 36 C10 40 16 42 24 42 C32 42 38 40 38 36 L38 16 C38 12 36 8 32 6 Z" />
        <line x1="24" y1="8" x2="24" y2="40" />
        <line x1="10" y1="18" x2="38" y2="18" />
        <line x1="10" y1="28" x2="38" y2="28" />
      </svg>
    ),
    fullbody: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Full body — human figure silhouette */}
        <circle cx="24" cy="8" r="5" />
        <path d="M24 13 L24 28" />
        <path d="M12 18 L24 16 L36 18" />
        <path d="M24 28 L16 42" />
        <path d="M24 28 L32 42" />
        <path d="M12 18 L10 28" />
        <path d="M36 18 L38 28" />
      </svg>
    ),
  };

  return (
    icons[group] ?? (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      >
        <circle cx="24" cy="24" r="16" />
      </svg>
    )
  );
}
