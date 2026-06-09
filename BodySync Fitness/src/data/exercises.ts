export type Exercise = {
  nome: string;
  series: number;
  reps: string;
  descanso: number;
  dica: string;
};

export type GrupoKey =
  | "peito"
  | "costas"
  | "pernas"
  | "ombros"
  | "biceps"
  | "triceps"
  | "abdomen"
  | "fullbody";

export const grupoLabels: Record<GrupoKey, string> = {
  peito: "Peito",
  costas: "Costas",
  pernas: "Pernas",
  ombros: "Ombros",
  biceps: "Bíceps",
  triceps: "Tríceps",
  abdomen: "Abdômen",
  fullbody: "Full Body",
};

export const exerciseDB: Record<GrupoKey, Exercise[]> = {
  peito: [
    { nome: "Supino Reto com Barra", series: 4, reps: "10", descanso: 90, dica: "Mantenha as escápulas retraídas." },
    { nome: "Crucifixo com Halteres", series: 3, reps: "12", descanso: 60, dica: "Cotovelos levemente flexionados." },
    { nome: "Supino Inclinado", series: 3, reps: "10", descanso: 90, dica: "Banco a 30-45 graus." },
    { nome: "Peck Deck", series: 3, reps: "15", descanso: 60, dica: "Aperte o peito no fim do movimento." },
    { nome: "Flexão de Braço", series: 3, reps: "12", descanso: 60, dica: "Corpo alinhado, core contraído." },
  ],
  costas: [
    { nome: "Remada Curvada com Barra", series: 4, reps: "10", descanso: 90, dica: "Tronco a 45 graus, costas retas." },
    { nome: "Puxada Frontal", series: 3, reps: "12", descanso: 60, dica: "Puxe até a parte alta do peito." },
    { nome: "Remada Unilateral", series: 3, reps: "12", descanso: 60, dica: "Apoio firme no banco." },
    { nome: "Pullover com Halter", series: 3, reps: "12", descanso: 60, dica: "Ative o serrátil e dorsal." },
    { nome: "Hiperextensão Lombar", series: 3, reps: "15", descanso: 45, dica: "Não hiperestenda além da neutra." },
  ],
  pernas: [
    { nome: "Agachamento Livre", series: 4, reps: "10", descanso: 120, dica: "Joelhos alinhados aos pés." },
    { nome: "Leg Press 45°", series: 4, reps: "12", descanso: 90, dica: "Pés na largura dos ombros." },
    { nome: "Cadeira Extensora", series: 3, reps: "15", descanso: 60, dica: "Contraia o quadríceps no topo." },
    { nome: "Cadeira Flexora", series: 3, reps: "15", descanso: 60, dica: "Movimento controlado." },
    { nome: "Panturrilha em Pé", series: 4, reps: "20", descanso: 45, dica: "Amplitude completa." },
  ],
  ombros: [
    { nome: "Desenvolvimento com Halteres", series: 4, reps: "10", descanso: 90, dica: "Cotovelos abaixo dos punhos." },
    { nome: "Elevação Lateral", series: 3, reps: "15", descanso: 60, dica: "Suba até a linha dos ombros." },
    { nome: "Elevação Frontal", series: 3, reps: "12", descanso: 60, dica: "Não balance o tronco." },
    { nome: "Remada Alta", series: 3, reps: "12", descanso: 60, dica: "Cotovelos altos, perto do corpo." },
    { nome: "Encolhimento de Ombros", series: 3, reps: "15", descanso: 45, dica: "Suba os ombros, não rotacione." },
  ],
  biceps: [
    { nome: "Rosca Direta com Barra", series: 4, reps: "10", descanso: 60, dica: "Cotovelos fixos ao lado do corpo." },
    { nome: "Rosca Martelo", series: 3, reps: "12", descanso: 60, dica: "Pegada neutra, foco no braquial." },
    { nome: "Rosca Concentrada", series: 3, reps: "12", descanso: 45, dica: "Apoie o cotovelo na coxa." },
    { nome: "Rosca Scott", series: 3, reps: "10", descanso: 60, dica: "Não estenda totalmente o cotovelo." },
    { nome: "Rosca Alternada", series: 3, reps: "12", descanso: 60, dica: "Supine no meio do movimento." },
  ],
  triceps: [
    { nome: "Tríceps Testa", series: 4, reps: "10", descanso: 60, dica: "Cotovelos fixos apontando para cima." },
    { nome: "Tríceps Corda na Polia", series: 3, reps: "15", descanso: 60, dica: "Abra a corda no fim." },
    { nome: "Mergulho no Banco", series: 3, reps: "12", descanso: 60, dica: "Ombros longe das orelhas." },
    { nome: "Extensão Unilateral", series: 3, reps: "12", descanso: 45, dica: "Movimento isolado, sem balanço." },
    { nome: "Tríceps Francês", series: 3, reps: "12", descanso: 60, dica: "Cotovelos próximos da cabeça." },
  ],
  abdomen: [
    { nome: "Abdominal Crunch", series: 4, reps: "20", descanso: 45, dica: "Eleve apenas até as escápulas." },
    { nome: "Prancha 45s", series: 3, reps: "45s", descanso: 45, dica: "Corpo alinhado, glúteos contraídos." },
    { nome: "Abdominal Bicicleta", series: 3, reps: "20", descanso: 45, dica: "Movimento controlado, sem puxar pescoço." },
    { nome: "Elevação de Pernas", series: 3, reps: "15", descanso: 45, dica: "Lombar pressionada no chão." },
    { nome: "Russian Twist", series: 3, reps: "20", descanso: 45, dica: "Tronco inclinado, core ativado." },
  ],
  fullbody: [
    { nome: "Burpee", series: 4, reps: "10", descanso: 60, dica: "Movimento explosivo e contínuo." },
    { nome: "Agachamento com Salto", series: 3, reps: "12", descanso: 60, dica: "Aterrissagem suave nos calcanhares." },
    { nome: "Flexão com Rotação", series: 3, reps: "10", descanso: 60, dica: "Rotacione o tronco completamente." },
    { nome: "Mountain Climber", series: 3, reps: "20", descanso: 45, dica: "Quadril estável, ritmo rápido." },
    { nome: "Swing com Kettlebell", series: 3, reps: "15", descanso: 60, dica: "Movimento vem do quadril." },
  ],
};
