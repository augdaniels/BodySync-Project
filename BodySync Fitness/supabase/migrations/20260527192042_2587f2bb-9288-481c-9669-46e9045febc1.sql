
-- ============ usuarios ============
CREATE TABLE public.usuarios (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  sexo text NOT NULL DEFAULT 'M' CHECK (sexo IN ('M','F')),
  peso_kg numeric NOT NULL DEFAULT 70,
  altura_cm numeric NOT NULL DEFAULT 170,
  data_nascimento date NOT NULL DEFAULT '1995-01-01',
  objetivo text NOT NULL DEFAULT 'cutting' CHECK (objetivo IN ('cutting','bulking')),
  nivel text NOT NULL DEFAULT 'iniciante' CHECK (nivel IN ('iniciante','intermediario','avancado')),
  tmb_calculada numeric NOT NULL DEFAULT 0,
  meta_calorica numeric NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.usuarios TO authenticated;
GRANT ALL ON public.usuarios TO service_role;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "u_select_own" ON public.usuarios FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "u_insert_own" ON public.usuarios FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "u_update_own" ON public.usuarios FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "u_delete_own" ON public.usuarios FOR DELETE TO authenticated USING (auth.uid() = id);

-- ============ exercicios (leitura pública) ============
CREATE TABLE public.exercicios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  grupo_muscular text NOT NULL,
  nivel text NOT NULL DEFAULT 'iniciante',
  series int NOT NULL,
  repeticoes text NOT NULL,
  descanso_segundos int NOT NULL,
  descricao text NOT NULL DEFAULT '',
  gif_url text
);
GRANT SELECT ON public.exercicios TO anon, authenticated;
GRANT ALL ON public.exercicios TO service_role;
ALTER TABLE public.exercicios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ex_public_read" ON public.exercicios FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.exercicios (nome, grupo_muscular, series, repeticoes, descanso_segundos) VALUES
('Supino Reto com Barra','peito',4,'10',90),
('Crucifixo com Halteres','peito',3,'12',60),
('Supino Inclinado','peito',3,'10',90),
('Peck Deck','peito',3,'15',60),
('Flexão de Braço','peito',3,'12',60),
('Remada Curvada','costas',4,'10',90),
('Puxada Frontal','costas',3,'12',60),
('Remada Unilateral','costas',3,'12',60),
('Pullover com Halter','costas',3,'12',60),
('Hiperextensão Lombar','costas',3,'15',45),
('Agachamento Livre','pernas',4,'10',120),
('Leg Press 45°','pernas',4,'12',90),
('Cadeira Extensora','pernas',3,'15',60),
('Cadeira Flexora','pernas',3,'15',60),
('Panturrilha em Pé','pernas',4,'20',45),
('Desenvolvimento com Halteres','ombros',4,'10',90),
('Elevação Lateral','ombros',3,'15',60),
('Elevação Frontal','ombros',3,'12',60),
('Remada Alta','ombros',3,'12',60),
('Encolhimento de Ombros','ombros',3,'15',45),
('Rosca Direta com Barra','biceps',4,'10',60),
('Rosca Martelo','biceps',3,'12',60),
('Rosca Concentrada','biceps',3,'12',45),
('Rosca Scott','biceps',3,'10',60),
('Rosca Alternada','biceps',3,'12',60),
('Tríceps Testa','triceps',4,'10',60),
('Tríceps Corda na Polia','triceps',3,'15',60),
('Mergulho no Banco','triceps',3,'12',60),
('Extensão Unilateral','triceps',3,'12',45),
('Tríceps Francês','triceps',3,'12',60),
('Abdominal Crunch','abdomen',4,'20',45),
('Prancha','abdomen',3,'45s',45),
('Abdominal Bicicleta','abdomen',3,'20',45),
('Elevação de Pernas','abdomen',3,'15',45),
('Russian Twist','abdomen',3,'20',45),
('Burpee','fullbody',4,'10',60),
('Agachamento com Salto','fullbody',3,'12',60),
('Flexão com Rotação','fullbody',3,'10',60),
('Mountain Climber','fullbody',3,'20',45),
('Swing com Kettlebell','fullbody',3,'15',60);

-- ============ treinos_concluidos ============
CREATE TABLE public.treinos_concluidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  grupo_muscular text NOT NULL,
  exercicios_concluidos int NOT NULL DEFAULT 0,
  data_conclusao timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.treinos_concluidos TO authenticated;
GRANT ALL ON public.treinos_concluidos TO service_role;
ALTER TABLE public.treinos_concluidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tc_select_own" ON public.treinos_concluidos FOR SELECT TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "tc_insert_own" ON public.treinos_concluidos FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "tc_update_own" ON public.treinos_concluidos FOR UPDATE TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "tc_delete_own" ON public.treinos_concluidos FOR DELETE TO authenticated USING (auth.uid() = usuario_id);

-- ============ refeicoes_salvas ============
CREATE TABLE public.refeicoes_salvas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  nome text NOT NULL,
  tipo_refeicao text NOT NULL,
  ingredientes jsonb NOT NULL DEFAULT '[]'::jsonb,
  preparo text NOT NULL DEFAULT '',
  calorias numeric NOT NULL DEFAULT 0,
  proteina_g numeric NOT NULL DEFAULT 0,
  carbo_g numeric NOT NULL DEFAULT 0,
  gordura_g numeric NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.refeicoes_salvas TO authenticated;
GRANT ALL ON public.refeicoes_salvas TO service_role;
ALTER TABLE public.refeicoes_salvas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rs_select_own" ON public.refeicoes_salvas FOR SELECT TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "rs_insert_own" ON public.refeicoes_salvas FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "rs_update_own" ON public.refeicoes_salvas FOR UPDATE TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "rs_delete_own" ON public.refeicoes_salvas FOR DELETE TO authenticated USING (auth.uid() = usuario_id);

-- ============ metricas_uso ============
CREATE TABLE public.metricas_uso (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  sessao_id text NOT NULL DEFAULT '',
  tela text NOT NULL DEFAULT '',
  acao text NOT NULL DEFAULT '',
  "timestamp" timestamptz NOT NULL DEFAULT now(),
  duracao_ms int
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.metricas_uso TO authenticated;
GRANT ALL ON public.metricas_uso TO service_role;
ALTER TABLE public.metricas_uso ENABLE ROW LEVEL SECURITY;
CREATE POLICY "mu_select_own" ON public.metricas_uso FOR SELECT TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "mu_insert_own" ON public.metricas_uso FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);

-- ============ avaliacoes_tarefa ============
CREATE TABLE public.avaliacoes_tarefa (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  tarefa text NOT NULL,
  nota int NOT NULL CHECK (nota BETWEEN 1 AND 5),
  "timestamp" timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.avaliacoes_tarefa TO authenticated;
GRANT ALL ON public.avaliacoes_tarefa TO service_role;
ALTER TABLE public.avaliacoes_tarefa ENABLE ROW LEVEL SECURITY;
CREATE POLICY "at_select_own" ON public.avaliacoes_tarefa FOR SELECT TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "at_insert_own" ON public.avaliacoes_tarefa FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);
