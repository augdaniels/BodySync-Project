// Edge Function: admin-reset-users
// Deletes ALL auth users and clears related app tables. ADMIN/DEV only.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    const tables = [
      "metricas_uso",
      "avaliacoes_tarefa",
      "refeicoes_salvas",
      "treinos_concluidos",
      "substituicoes_exercicios",
      "ficha_usuario",
      "usuarios",
    ];
    for (const t of tables) {
      await supabaseAdmin
        .from(t)
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");
    }

    let deleted = 0;
    let page = 1;
    // paginate through users
    while (true) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage: 200,
      });
      if (error) throw error;
      const users = data?.users ?? [];
      if (users.length === 0) break;
      for (const u of users) {
        const { error: delErr } = await supabaseAdmin.auth.admin.deleteUser(u.id);
        if (!delErr) deleted++;
      }
      if (users.length < 200) break;
      page++;
    }

    return new Response(
      JSON.stringify({
        deleted,
        message: `${deleted} usuários deletados com sucesso`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
