import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ArrowRight, Check, ChevronRight, Info, Loader2, LogOut, Pencil, TrendingDown, TrendingUp, User, X } from "lucide-react";

import { toast } from "sonner";
import { AppLayout, AppHeader } from "@/components/AppLayout";
import { Button, Card } from "@/components/UI";
import { BackButton } from "@/components/BackButton";
import { useApp, objetivoLabel, nivelLabel, type Objetivo } from "@/state/AppState";
import { supabase } from "@/integrations/supabase/client";
import { grupoLabels, type GrupoKey } from "@/data/exercises";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Perfil — BodySync" },
      { name: "description", content: "Suas informações e progresso." },
    ],
  }),
  component: PerfilPage,
});

type SubRow = {
  id: string;
  grupo_muscular: string;
  exercicio_original_nome: string;
  exercicio_substituto_nome: string;
  data_substituicao: string;
  dias_com_ficha_original: number;
};


function PerfilPage() {
  const { data, tmb, meta, signOut, session, setData, saveProfile, pushToast } = useApp();
  const navigate = useNavigate();
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [resetting, setResetting] = useState(false);
  const [showEditObjetivo, setShowEditObjetivo] = useState(false);
  const [novoObjetivo, setNovoObjetivo] = useState<Objetivo>(data.objetivo);
  const [savingObjetivo, setSavingObjetivo] = useState(false);
  const [editingPeso, setEditingPeso] = useState(false);
  const [novoPeso, setNovoPeso] = useState<string>(String(data.peso));
  const [pesoError, setPesoError] = useState<string | null>(null);
  const [savingPeso, setSavingPeso] = useState(false);
  const [flashRows, setFlashRows] = useState(false);
  const [calorieChange, setCalorieChange] = useState<{ old: number; novo: number } | null>(null);
  const [calorieChangeFading, setCalorieChangeFading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(data.avatarUrl);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notificacoes, setNotificacoes] = useState<boolean>(data.notificacoesAtivas);
  const isDev = import.meta.env.DEV;

  useEffect(() => {
    setAvatarUrl(data.avatarUrl);
  }, [data.avatarUrl]);

  useEffect(() => {
    setNotificacoes(data.notificacoesAtivas);
  }, [data.notificacoesAtivas]);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !session?.user) return;
    if (file.size > 2 * 1024 * 1024) {
      pushToast("Imagem muito grande. Máximo 2MB.");
      return;
    }
    setUploading(true);
    const fileExt = (file.name.split(".").pop() || "jpg").toLowerCase();
    const fileName = `${session.user.id}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(fileName, file, { upsert: true, contentType: file.type });
    if (uploadError) {
      pushToast("Erro ao fazer upload da foto.");
      setUploading(false);
      return;
    }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(fileName);
    const publicUrl = `${pub.publicUrl}?t=${Date.now()}`;
    const { error: updErr } = await supabase
      .from("usuarios")
      .update({ avatar_url: publicUrl } as never)
      .eq("id", session.user.id);
    if (updErr) {
      pushToast("Erro ao salvar foto no perfil.");
      setUploading(false);
      return;
    }
    setAvatarUrl(publicUrl);
    setData({ avatarUrl: publicUrl });
    setUploading(false);
    pushToast("Foto de perfil atualizada!");
  };

  const handleNotificacoes = async (value: boolean) => {
    setNotificacoes(value);
    setData({ notificacoesAtivas: value });
    if (session?.user) {
      await supabase
        .from("usuarios")
        .update({ notificacoes_ativas: value } as never)
        .eq("id", session.user.id);
    }
    if (value && typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        /* noop */
      }
    }
    pushToast(value ? "Notificações ativadas!" : "Notificações desativadas.");
  };


  const startEditPeso = () => {
    setNovoPeso(String(data.peso));
    setPesoError(null);
    setEditingPeso(true);
  };

  const cancelEditPeso = () => {
    setEditingPeso(false);
    setPesoError(null);
  };

  const salvarPeso = async () => {
    const peso = parseFloat(novoPeso);
    if (isNaN(peso) || peso < 30 || peso > 250) {
      setPesoError("Peso inválido");
      return;
    }
    setSavingPeso(true);
    const metaAntiga = meta;
    try {
      setData({ peso });
      const { error } = await saveProfile();
      if (error) throw new Error(error);
      setEditingPeso(false);
      setPesoError(null);
      // Trigger flash
      setFlashRows(true);
      setTimeout(() => setFlashRows(false), 700);
      // Show summary box
      // Wait a tick so `meta` recomputes via state
      setTimeout(() => {
        // metaAntiga captured before update; new meta available via closure on next render — use computed approximation
      }, 0);
      toast.success("Peso atualizado! Meta calórica recalculada.");
    } catch (e) {
      toast.error(`Falha: ${(e as Error).message}`);
    } finally {
      setSavingPeso(false);
    }
    // Defer showing summary until after meta recomputes
    setTimeout(() => {
      setCalorieChange({ old: metaAntiga, novo: 0 });
    }, 50);
  };

  // When meta changes after save, fill in the new value and schedule fade-out
  useEffect(() => {
    if (calorieChange && calorieChange.novo === 0) {
      setCalorieChange({ old: calorieChange.old, novo: meta });
      setCalorieChangeFading(false);
      const fadeT = setTimeout(() => setCalorieChangeFading(true), 4500);
      const hideT = setTimeout(() => setCalorieChange(null), 5000);
      return () => {
        clearTimeout(fadeT);
        clearTimeout(hideT);
      };
    }
  }, [meta, calorieChange]);

  const openEditObjetivo = () => {
    setNovoObjetivo(data.objetivo);
    setShowEditObjetivo(true);
  };

  const salvarObjetivo = async () => {
    setSavingObjetivo(true);
    try {
      setData({ objetivo: novoObjetivo });
      const { error } = await saveProfile();
      if (error) throw new Error(error);
      toast.success("Objetivo atualizado com sucesso!");
      setShowEditObjetivo(false);
    } catch (e) {
      toast.error(`Falha: ${(e as Error).message}`);
    } finally {
      setSavingObjetivo(false);
    }
  };

  const resetUsers = async () => {
    if (!confirm("Tem certeza? Isso vai deletar TODOS os usuários e dados.")) return;
    setResetting(true);
    const toastId = toast.loading("Resetando usuários...");
    try {
      const { data: res, error } = await supabase.functions.invoke("admin-reset-users");
      if (error) throw error;
      if (res?.error) throw new Error(res.error);
      toast.success(res?.message ?? "Reset concluído.", { id: toastId });
      await signOut();
      navigate({ to: "/login" });
    } catch (e) {
      toast.error(`Falha: ${(e as Error).message}`, { id: toastId });
    } finally {
      setResetting(false);
    }
  };

  useEffect(() => {
    if (!session?.user) return;
    let cancel = false;
    (async () => {
      const { data: rows } = await supabase
        .from("substituicoes_exercicios")
        .select(
          "id, grupo_muscular, exercicio_original_nome, exercicio_substituto_nome, data_substituicao, dias_com_ficha_original",
        )
        .eq("usuario_id", session.user.id)
        .order("data_substituicao", { ascending: false });
      if (!cancel) setSubs((rows ?? []) as SubRow[]);
    })();
    return () => {
      cancel = true;
    };
  }, [session]);

  const logout = async () => {
    await signOut();
    navigate({ to: "/login" });
  };

  return (
    <AppLayout>
      <AppHeader back={<BackButton tela="perfil" />} title="Meu Perfil" />

      <section
        className="grid grid-cols-1 gap-6 px-4 py-5 sm:px-8 sm:py-7 sm:max-w-[600px] sm:mx-auto lg:max-w-none lg:mx-0 lg:grid-cols-[280px_1fr]"
      >
        {/* LEFT */}
        <Card className="flex flex-col items-center p-6 text-center">
          <div style={{ position: "relative", display: "inline-block", width: 96, height: 96 }}>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

            {/* AVATAR CIRCLE */}
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: "50%",
                background: "#1A2214",
                border: "2px solid #8A9E6A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Foto de perfil"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                  onError={() => setAvatarUrl(null)}
                />
              ) : (
                <User size={44} color="#8A9E6A" />
              )}

              {uploading && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "50%",
                    background: "rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      border: "3px solid rgba(255,255,255,0.25)",
                      borderTopColor: "#148F77",
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }}
                  />
                </div>
              )}
            </div>

            {/* PENCIL BUTTON */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              aria-label="Alterar foto de perfil"
              onMouseEnter={(e) => {
                if (!uploading) e.currentTarget.style.background = "#A8BC87";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#8A9E6A";
              }}
              style={{
                position: "absolute",
                bottom: 2,
                right: 2,
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "#8A9E6A",
                border: "2.5px solid #0A0A0A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: uploading ? "not-allowed" : "pointer",
                zIndex: 10,
                boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
                padding: 0,
              }}
            >
              <Pencil size={13} color="#0A0A0A" strokeWidth={2.5} />
            </button>

            {/* HIDDEN FILE INPUT */}
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              ref={fileInputRef}
              onChange={handleAvatarUpload}
            />
          </div>
          <h2 className="mt-4 text-[20px] font-bold text-foreground">
            {data.nome || "Usuário"}
          </h2>
          <p className="text-[13px] text-[color:var(--color-muted-foreground)]">
            {data.email || "—"}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="rounded-[20px] bg-[color:var(--color-accent-faint)] px-3 py-1 text-[12px] font-semibold text-accent">
              {objetivoLabel[data.objetivo]}
            </span>
            <span className="rounded-[20px] bg-[color:var(--color-accent-faint)] px-3 py-1 text-[12px] font-semibold text-accent">
              {nivelLabel[data.nivel]}
            </span>
          </div>

          <div className="mt-6 w-full space-y-3">
            <Button
              variant="outline"
              full
              onClick={openEditObjetivo}
            >
              Editar objetivo
            </Button>
            <Button variant="danger" full onClick={logout}>
              <LogOut size={18} />
              Sair da conta
            </Button>
          </div>
        </Card>

        {/* RIGHT */}
        <div className="space-y-5">
          <Card className="p-6">
            <h3 className="mb-4 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Dados físicos
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PesoRow
                value={data.peso}
                editing={editingPeso}
                novoPeso={novoPeso}
                setNovoPeso={setNovoPeso}
                onStart={startEditPeso}
                onSave={salvarPeso}
                onCancel={cancelEditPeso}
                saving={savingPeso}
                error={pesoError}
                flash={flashRows}
              />
              <DataRow label="Altura" value={`${data.altura} cm`} />
              <DataRow label="Meta calórica" value={`${meta} kcal`} flash={flashRows} />
              <DataRow label="TMB calculada" value={`${tmb} kcal`} flash={flashRows} />
            </div>
            {calorieChange && calorieChange.novo > 0 && (
              <div
                style={{
                  marginTop: 16,
                  background: "#EAF6F3",
                  border: "1px solid #A9DFBF",
                  borderRadius: 8,
                  padding: "12px 16px",
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  opacity: calorieChangeFading ? 0 : 1,
                  transition: "opacity 0.5s ease-out",
                }}
              >
                <Info size={16} color="#148F77" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 13, color: "#1a6b57", fontWeight: 500 }}>
                  Meta calórica ajustada de {calorieChange.old} kcal para {calorieChange.novo} kcal com base no novo peso.
                </span>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="mb-4 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Progresso
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DataRow
                label="Treinos concluídos"
                value={String(data.treinosFeitos)}
              />
              <DataRow
                label="Refeições salvas"
                value={String(data.savedMeals.length)}
              />
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Histórico de Substituições
            </h3>
            {subs.length === 0 ? (
              <p className="text-[13px] text-[color:var(--color-muted-foreground)]">
                Nenhuma substituição realizada ainda.
              </p>
            ) : (
              <ul className="space-y-3">
                {subs.map((s) => {
                  const dias = s.dias_com_ficha_original;
                  const diasLabel =
                    dias === 0
                      ? "Substituído no primeiro treino"
                      : dias === 1
                        ? "1 dia com a ficha anterior"
                        : `${dias} dias com a ficha anterior`;
                  const dateStr = new Date(s.data_substituicao).toLocaleDateString(
                    "pt-BR",
                  );
                  const label =
                    grupoLabels[s.grupo_muscular as GrupoKey] ?? s.grupo_muscular;
                  return (
                    <li
                      key={s.id}
                      className="rounded-[10px] border border-border bg-background p-4"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[13px] font-bold text-foreground">
                          {label}
                        </span>
                        <span className="text-[12px] text-[color:var(--color-muted-foreground)]">
                          {dateStr}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[13px] text-foreground">
                        <span className="line-through opacity-60">
                          {s.exercicio_original_nome}
                        </span>
                        <ArrowRight size={14} className="text-accent" />
                        <span className="font-semibold text-accent">
                          {s.exercicio_substituto_nome}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] text-[color:var(--color-muted-foreground)]">
                        {diasLabel}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>



          <Card className="p-6">
            <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Configurações
            </h3>
            <SettingRow
              label="Alterar objetivo"
              onClick={openEditObjetivo}
            />
            <div className="flex w-full items-center justify-between border-b border-border py-3 last:border-b-0">
              <div className="flex flex-col">
                <span className="text-[14px] font-medium text-foreground">
                  Notificações
                </span>
                <span style={{ fontSize: 11, color: "var(--color-muted-foreground, #64748B)" }}>
                  Receber lembretes de treino
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notificacoes}
                aria-label="Notificações"
                onClick={() => handleNotificacoes(!notificacoes)}
                style={{
                  width: 44,
                  height: 24,
                  borderRadius: 12,
                  background: notificacoes ? "var(--color-primary, #8A9E6A)" : "var(--color-border, #e5e7eb)",
                  transition: "background 0.2s",
                  cursor: "pointer",
                  position: "relative",
                  border: "none",
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "white",
                    position: "absolute",
                    top: 3,
                    left: notificacoes ? 23 : 3,
                    transition: "left 0.2s",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
                    display: "block",
                  }}
                />
              </button>
            </div>
          </Card>

          {isDev && (
            <Card className="p-6">
              <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                Admin (dev)
              </h3>
              <Button
                full
                variant="danger"
                onClick={resetUsers}
                disabled={resetting}
              >
                {resetting ? "Resetando..." : "Reset (Admin)"}
              </Button>
            </Card>
          )}
        </div>
      </section>

      {showEditObjetivo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowEditObjetivo(false)}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-[16px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-primary px-6 py-5 text-white">
              <h2 className="text-[18px] font-bold">Alterar Objetivo</h2>
              <p className="mt-1 text-[13px] opacity-80">
                Sua meta calórica será recalculada
              </p>
              <button
                type="button"
                onClick={() => setShowEditObjetivo(false)}
                aria-label="Fechar"
                className="absolute right-4 top-4 rounded-full p-1 text-white/80 hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-6">
              {(["cutting", "bulking"] as Objetivo[]).map((o) => {
                const selected = novoObjetivo === o;
                const Icon = o === "cutting" ? TrendingDown : TrendingUp;
                return (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setNovoObjetivo(o)}
                    className={`flex flex-col items-start gap-2 rounded-[12px] border-2 p-4 text-left transition-colors ${
                      selected
                        ? "border-accent bg-[#EAF6F3]"
                        : "border-border bg-white hover:border-accent/50"
                    }`}
                  >
                    <Icon size={28} className="text-accent" />
                    <p className="text-[16px] font-bold text-foreground">
                      {o === "cutting" ? "Cutting" : "Bulking"}
                    </p>
                    <p className="text-[12px] text-[color:var(--color-muted-foreground)]">
                      {o === "cutting"
                        ? "Déficit calórico · Perda de gordura"
                        : "Superávit calórico · Ganho de massa"}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
              <Button
                variant="ghost"
                onClick={() => setShowEditObjetivo(false)}
                disabled={savingObjetivo}
              >
                Cancelar
              </Button>
              <Button onClick={salvarObjetivo} disabled={savingObjetivo}>
                {savingObjetivo ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function DataRow({ label, value, flash }: { label: string; value: string; flash?: boolean }) {
  return (
    <div
      className="flex items-center justify-between rounded-[8px] px-4 py-3"
      style={{
        background: flash ? "#EAF6F3" : "var(--color-background, #fff)",
        transition: "background 0.6s ease-out",
      }}
    >
      <span className="text-[13px] text-[color:var(--color-muted-foreground)]">
        {label}
      </span>
      <span className="text-[14px] font-bold text-foreground">{value}</span>
    </div>
  );
}

function PesoRow({
  value,
  editing,
  novoPeso,
  setNovoPeso,
  onStart,
  onSave,
  onCancel,
  saving,
  error,
  flash,
}: {
  value: number;
  editing: boolean;
  novoPeso: string;
  setNovoPeso: (v: string) => void;
  onStart: () => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  error: string | null;
  flash: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-1 rounded-[8px] px-4 py-3"
      style={{
        background: flash ? "#EAF6F3" : "var(--color-background, #fff)",
        transition: "background 0.6s ease-out",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] text-[color:var(--color-muted-foreground)]">
          Peso atual
        </span>
        {!editing ? (
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-bold text-foreground">{value} kg</span>
            <button
              type="button"
              onClick={onStart}
              aria-label="Editar peso"
              className="rounded p-1 hover:bg-[#EAF6F3]"
            >
              <Pencil size={14} color="#148F77" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={30}
              max={250}
              step={0.1}
              value={novoPeso}
              onChange={(e) => setNovoPeso(e.target.value)}
              autoFocus
              style={{
                height: 36,
                border: "1.5px solid #148F77",
                borderRadius: 8,
                padding: "0 12px",
                width: 100,
                fontSize: 14,
                fontWeight: 600,
                outline: "none",
              }}
            />
            <span className="text-[13px] text-[color:var(--color-muted-foreground)]">kg</span>
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              aria-label="Salvar"
              className="rounded p-1 hover:bg-[#EAF6F3] disabled:opacity-50"
            >
              <Check size={18} color="#148F77" />
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              aria-label="Cancelar"
              className="rounded p-1 hover:bg-gray-100 disabled:opacity-50"
            >
              <X size={18} color="#888" />
            </button>
          </div>
        )}
      </div>
      {error && (
        <span style={{ fontSize: 12, color: "#c0392b", fontWeight: 500 }}>{error}</span>
      )}
    </div>
  );
}

function SettingRow({
  label,
  onClick,
  icon,
}: {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-between border-b border-border py-3 text-left transition-colors last:border-b-0 hover:text-accent"
    >
      <span className="flex items-center gap-2 text-[14px] font-medium text-foreground">
        {icon}
        {label}
      </span>
      <ChevronRight size={18} className="text-[color:var(--color-muted-foreground)]" />
    </button>
  );
}
