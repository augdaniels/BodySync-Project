CREATE TABLE public.ficha_usuario (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL,
  grupo_muscular text NOT NULL,
  exercicio_id uuid NOT NULL,
  posicao integer NOT NULL,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, grupo_muscular, posicao)
);

CREATE INDEX idx_ficha_usuario_lookup ON public.ficha_usuario (usuario_id, grupo_muscular, posicao);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ficha_usuario TO authenticated;
GRANT ALL ON public.ficha_usuario TO service_role;

ALTER TABLE public.ficha_usuario ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fu_select_own" ON public.ficha_usuario FOR SELECT TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "fu_insert_own" ON public.ficha_usuario FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "fu_update_own" ON public.ficha_usuario FOR UPDATE TO authenticated USING (auth.uid() = usuario_id) WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "fu_delete_own" ON public.ficha_usuario FOR DELETE TO authenticated USING (auth.uid() = usuario_id);