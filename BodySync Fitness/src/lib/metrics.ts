import { supabase } from "@/integrations/supabase/client";

function getSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  let id = sessionStorage.getItem("bodysync_sessao_id");
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem("bodysync_sessao_id", id);
  }
  return id;
}

export async function logMetric(tela: string, acao: string, duracao_ms?: number) {
  try {
    const { data } = await supabase.auth.getSession();
    const uid = data.session?.user.id;
    if (!uid) return;
    await supabase.from("metricas_uso").insert({
      usuario_id: uid,
      sessao_id: getSessionId(),
      tela,
      acao,
      duracao_ms: duracao_ms ?? null,
    });
  } catch {
    // swallow — metrics never block UX
  }
}
