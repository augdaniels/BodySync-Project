
CREATE TABLE public.substituicoes_exercicios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  usuario_id UUID NOT NULL,
  grupo_muscular TEXT NOT NULL,
  exercicio_original_id UUID,
  exercicio_original_nome TEXT NOT NULL,
  exercicio_substituto_id UUID,
  exercicio_substituto_nome TEXT NOT NULL,
  data_substituicao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  dias_com_ficha_original INTEGER NOT NULL DEFAULT 0
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.substituicoes_exercicios TO authenticated;
GRANT ALL ON public.substituicoes_exercicios TO service_role;

ALTER TABLE public.substituicoes_exercicios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "se_select_own" ON public.substituicoes_exercicios FOR SELECT TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "se_insert_own" ON public.substituicoes_exercicios FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "se_update_own" ON public.substituicoes_exercicios FOR UPDATE TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "se_delete_own" ON public.substituicoes_exercicios FOR DELETE TO authenticated USING (auth.uid() = usuario_id);

CREATE INDEX idx_se_usuario ON public.substituicoes_exercicios(usuario_id, data_substituicao DESC);

-- Seed alternative exercises
INSERT INTO public.exercicios (grupo_muscular, nome, series, repeticoes, descanso_segundos, descricao, nivel) VALUES
('peito', 'Supino Declinado', 3, '12', 75, '', 'iniciante'),
('peito', 'Crossover na Polia', 3, '15', 60, '', 'iniciante'),
('peito', 'Flexão Diamante', 3, '10', 60, '', 'iniciante'),
('peito', 'Pullover com Barra', 3, '12', 75, '', 'iniciante'),
('peito', 'Supino com Halteres', 4, '10', 90, '', 'iniciante'),
('costas', 'Barra Fixa', 4, '8', 90, '', 'iniciante'),
('costas', 'Remada Cavalinho', 4, '10', 90, '', 'iniciante'),
('costas', 'Remada Serrote', 3, '12', 60, '', 'iniciante'),
('costas', 'Face Pull', 3, '15', 60, '', 'iniciante'),
('costas', 'Levantamento Terra', 4, '8', 120, '', 'iniciante'),
('pernas', 'Avanço com Halteres', 3, '12', 75, '', 'iniciante'),
('pernas', 'Stiff', 4, '10', 90, '', 'iniciante'),
('pernas', 'Agachamento Sumô', 3, '15', 60, '', 'iniciante'),
('pernas', 'Mesa Flexora', 3, '12', 60, '', 'iniciante'),
('pernas', 'Leg Press Unilateral', 3, '12', 75, '', 'iniciante'),
('ombros', 'Arnold Press', 3, '12', 75, '', 'iniciante'),
('ombros', 'Elevação Lateral na Polia', 3, '15', 60, '', 'iniciante'),
('ombros', 'Desenvolvimento Militar', 4, '10', 90, '', 'iniciante'),
('ombros', 'Pássaro', 3, '15', 60, '', 'iniciante'),
('ombros', 'Elevação Frontal com Disco', 3, '12', 60, '', 'iniciante'),
('biceps', 'Rosca 21', 3, '21', 75, '', 'iniciante'),
('biceps', 'Rosca no Cabo', 3, '15', 60, '', 'iniciante'),
('biceps', 'Rosca Inversa', 3, '12', 60, '', 'iniciante'),
('biceps', 'Rosca com Barra W', 4, '10', 75, '', 'iniciante'),
('biceps', 'Rosca Inclinado com Halteres', 3, '12', 60, '', 'iniciante'),
('triceps', 'Tríceps Kickback', 3, '15', 60, '', 'iniciante'),
('triceps', 'Mergulho entre Bancos', 3, '12', 60, '', 'iniciante'),
('triceps', 'Tríceps na Polia Alta', 3, '15', 60, '', 'iniciante'),
('triceps', 'Supino Fechado', 4, '10', 90, '', 'iniciante'),
('triceps', 'Extensão Overhead com Halter', 3, '12', 75, '', 'iniciante'),
('abdomen', 'Abdominal com Roda', 3, '10', 60, '', 'iniciante'),
('abdomen', 'Prancha Lateral', 3, '30s', 45, '', 'iniciante'),
('abdomen', 'Abdominal Canivete', 3, '15', 60, '', 'iniciante'),
('abdomen', 'Crunch Oblíquo', 3, '20', 45, '', 'iniciante'),
('abdomen', 'Dead Bug', 3, '10', 60, '', 'iniciante'),
('fullbody', 'Thruster com Halteres', 4, '10', 75, '', 'iniciante'),
('fullbody', 'Clean and Press', 3, '8', 90, '', 'iniciante'),
('fullbody', 'Box Jump', 3, '10', 60, '', 'iniciante'),
('fullbody', 'Kettlebell Complex', 3, '12', 75, '', 'iniciante'),
('fullbody', 'Bear Crawl', 3, '20m', 60, '', 'iniciante');
