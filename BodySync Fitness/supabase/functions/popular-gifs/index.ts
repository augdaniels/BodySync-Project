// Edge Function: popular-gifs
// One-time migration to populate exercicios.gif_url using wger.de API.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const nameMap: Record<string, string> = {
  "Supino Reto com Barra": "bench press",
  "Crucifixo com Halteres": "dumbbell flyes",
  "Supino Inclinado": "incline bench press",
  "Peck Deck": "pec deck",
  "Flexão de Braço": "push-up",
  "Supino Declinado": "decline bench press",
  "Crossover na Polia": "cable crossover",
  "Flexão Diamante": "diamond push-up",
  "Pullover com Halter": "pullover",
  "Supino com Halteres": "dumbbell bench press",
  "Remada Curvada": "bent over row",
  "Puxada Frontal": "lat pulldown",
  "Remada Unilateral": "one arm row",
  "Hiperextensão Lombar": "back extension",
  "Barra Fixa": "pull-up",
  "Remada Cavalinho": "t-bar row",
  "Remada Serrote": "seated cable row",
  "Face Pull": "face pull",
  "Levantamento Terra": "deadlift",
  "Agachamento Livre": "squat",
  "Leg Press 45°": "leg press",
  "Cadeira Extensora": "leg extension",
  "Cadeira Flexora": "leg curl",
  "Panturrilha em Pé": "calf raise",
  "Avanço com Halteres": "lunge",
  "Stiff": "romanian deadlift",
  "Agachamento Sumô": "sumo squat",
  "Mesa Flexora": "lying leg curl",
  "Leg Press Unilateral": "leg press",
  "Desenvolvimento com Halteres": "shoulder press",
  "Elevação Lateral": "lateral raise",
  "Elevação Frontal": "front raise",
  "Remada Alta": "upright row",
  "Encolhimento de Ombros": "shrug",
  "Arnold Press": "arnold press",
  "Elevação Lateral na Polia": "cable lateral raise",
  "Desenvolvimento Militar": "overhead press",
  "Pássaro": "reverse fly",
  "Elevação Frontal com Disco": "front raise",
  "Rosca Direta com Barra": "barbell curl",
  "Rosca Martelo": "hammer curl",
  "Rosca Concentrada": "concentration curl",
  "Rosca Scott": "preacher curl",
  "Rosca Alternada com Halteres": "alternating curl",
  "Rosca 21": "barbell curl",
  "Rosca no Cabo": "cable curl",
  "Rosca Inversa": "reverse curl",
  "Rosca com Barra W": "ez bar curl",
  "Rosca Inclinado com Halteres": "incline curl",
  "Tríceps Testa": "skull crusher",
  "Tríceps Corda na Polia": "triceps pushdown",
  "Mergulho no Banco": "tricep dip",
  "Extensão Unilateral": "tricep extension",
  "Tríceps Francês": "tricep extension",
  "Tríceps Kickback": "tricep kickback",
  "Mergulho entre Bancos": "bench dip",
  "Tríceps na Polia Alta": "triceps pushdown",
  "Supino Fechado": "close grip bench press",
  "Extensão Overhead com Halter": "overhead extension",
  "Abdominal Crunch": "crunch",
  "Prancha": "plank",
  "Abdominal Bicicleta": "bicycle crunch",
  "Elevação de Pernas": "leg raise",
  "Russian Twist": "russian twist",
  "Abdominal com Roda": "ab wheel",
  "Prancha Lateral": "side plank",
  "Abdominal Canivete": "jackknife sit-up",
  "Crunch Oblíquo": "oblique crunch",
  "Dead Bug": "dead bug",
  "Burpee": "burpee",
  "Agachamento com Salto": "jump squat",
  "Flexão com Rotação": "push-up",
  "Mountain Climber": "mountain climber",
  "Swing com Kettlebell": "kettlebell swing",
  "Thruster com Halteres": "thruster",
  "Clean and Press": "clean and press",
  "Box Jump": "box jump",
  "Kettlebell Complex": "kettlebell swing",
  "Bear Crawl": "bear crawl",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: exercises, error } = await supabase
      .from("exercicios")
      .select("id, nome, gif_url")
      .or("gif_url.is.null,gif_url.ilike.%muscle.wiki%");

    if (error) throw error;

    let updated = 0;
    const failed: string[] = [];
    let firstLogged = false;

    for (const ex of exercises ?? []) {
      try {
        const term = nameMap[ex.nome] ?? ex.nome;
        const searchUrl = `https://wger.de/api/v2/exercise/search/?term=${encodeURIComponent(term)}&language=english&format=json`;
        const searchRes = await fetch(searchUrl);
        const searchData = await searchRes.json();
        if (!firstLogged) {
          console.log(
            `[popular-gifs] first exercise "${ex.nome}" (term="${term}") wger response:`,
            JSON.stringify(searchData),
          );
          firstLogged = true;
        }

        if (!searchData?.suggestions?.length) {
          failed.push(ex.nome);
          await sleep(300);
          continue;
        }

        const baseId = searchData.suggestions[0].data.base_id;
        const infoRes = await fetch(
          `https://wger.de/api/v2/exerciseinfo/${baseId}/?format=json`,
        );
        const infoData = await infoRes.json();
        const rawImage = infoData?.images?.[0]?.image ?? null;

        if (!rawImage) {
          failed.push(ex.nome);
          await sleep(300);
          continue;
        }

        const fullUrl = rawImage.startsWith("http")
          ? rawImage
          : `https://wger.de${rawImage}`;

        const { error: updErr } = await supabase
          .from("exercicios")
          .update({ gif_url: fullUrl })
          .eq("id", ex.id);

        if (updErr) {
          failed.push(ex.nome);
        } else {
          updated++;
        }
      } catch (_e) {
        failed.push(ex.nome);
      }
      await sleep(300);
    }

    return new Response(
      JSON.stringify({ updated, failed, total: exercises?.length ?? 0 }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
