import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Meal, MealType } from "@/data/meals";
import type { GrupoKey } from "@/data/exercises";

export type Objetivo = "cutting" | "bulking";
export type Nivel = "iniciante" | "intermediario" | "avancado";
export type Sexo = "masculino" | "feminino";

export type SavedMeal = Meal & {
  id: string;
  type: MealType;
  savedAt: number;
};

export type AppData = {
  nome: string;
  email: string;
  sexo: Sexo;
  peso: number;
  altura: number;
  nascimento: string;
  objetivo: Objetivo;
  nivel: Nivel;
  treinosFeitos: number;
  savedMeals: SavedMeal[];
  avatarUrl: string | null;
  notificacoesAtivas: boolean;
};

const DEFAULT_DATA: AppData = {
  nome: "",
  email: "",
  sexo: "masculino",
  peso: 75,
  altura: 175,
  nascimento: "1995-01-01",
  objetivo: "cutting",
  nivel: "iniciante",
  treinosFeitos: 0,
  savedMeals: [],
  avatarUrl: null,
  notificacoesAtivas: true,
};


type Toast = { id: number; message: string };

type Ctx = {
  session: Session | null;
  authReady: boolean;
  profileLoaded: boolean;
  hasProfile: boolean;
  data: AppData;
  setData: (patch: Partial<AppData>) => void;

  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  saveProfile: () => Promise<{ error: string | null }>;
  refreshSavedMeals: () => Promise<void>;
  refreshTreinos: () => Promise<void>;

  toasts: Toast[];
  pushToast: (message: string) => void;

  idade: number;
  tmb: number;
  meta: number;
  proteinaMeta: number;

  currentGrupo: GrupoKey | null;
  setCurrentGrupo: (g: GrupoKey | null) => void;
  checked: Record<string, boolean>;
  toggleChecked: (key: string) => void;
  resetChecked: () => void;

  currentMeal: (Meal & { type: MealType }) | null;
  setCurrentMeal: (m: (Meal & { type: MealType }) | null) => void;
  saveCurrentMeal: () => Promise<void>;
};

const AppCtx = createContext<Ctx | null>(null);

function calcIdade(nascimento: string): number {
  const d = new Date(nascimento);
  if (isNaN(d.getTime())) return 25;
  const diff = Date.now() - d.getTime();
  return Math.max(15, Math.floor(diff / (365.25 * 24 * 3600 * 1000)));
}

function calcTMB(d: AppData): number {
  const idade = calcIdade(d.nascimento);
  const base = 10 * d.peso + 6.25 * d.altura - 5 * idade;
  return Math.round(d.sexo === "masculino" ? base + 5 : base - 161);
}

const ACTIVITY: Record<Nivel, number> = {
  iniciante: 1.2,
  intermediario: 1.375,
  avancado: 1.55,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [data, setDataState] = useState<AppData>(DEFAULT_DATA);

  const [currentGrupo, setCurrentGrupo] = useState<GrupoKey | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [currentMeal, setCurrentMeal] = useState<
    (Meal & { type: MealType }) | null
  >(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const setData = useCallback(
    (patch: Partial<AppData>) => setDataState((p) => ({ ...p, ...patch })),
    [],
  );

  // -------- Auth bootstrap --------
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      if (!sess) {
        setProfileLoaded(true);
        setHasProfile(false);
        setDataState(DEFAULT_DATA);
      }
    });
    // Validate the persisted session with the Auth server. If the user was
    // deleted (or token revoked) getUser() errors — sign out so we don't
    // route a ghost session into onboarding.
    (async () => {
      const { data: sessData } = await supabase.auth.getSession();
      if (sessData.session) {
        const { data: userData, error } = await supabase.auth.getUser();
        if (error || !userData.user) {
          await supabase.auth.signOut();
          setSession(null);
          setProfileLoaded(true);
          setHasProfile(false);
        } else {
          setSession(sessData.session);
        }
      }
      setAuthReady(true);
    })();
    return () => sub.subscription.unsubscribe();
  }, []);

  // -------- Load profile + history on session --------
  const loadAll = useCallback(async (userId: string, email: string) => {
    setProfileLoaded(false);
    const { data: row } = await supabase
      .from("usuarios")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (row) {
      setDataState((prev) => ({
        ...prev,
        nome: row.nome ?? "",
        email: row.email ?? email,
        sexo: row.sexo === "F" ? "feminino" : "masculino",
        peso: Number(row.peso_kg) || 75,
        altura: Number(row.altura_cm) || 175,
        nascimento: row.data_nascimento ?? "1995-01-01",
        objetivo: (row.objetivo as Objetivo) ?? "cutting",
        nivel: (row.nivel as Nivel) ?? "iniciante",
        avatarUrl: (row as { avatar_url?: string | null }).avatar_url ?? null,
        notificacoesAtivas:
          (row as { notificacoes_ativas?: boolean | null }).notificacoes_ativas ?? true,
      }));
      setHasProfile(true);
    } else {
      setDataState((prev) => ({ ...prev, email }));
      setHasProfile(false);
    }

    const [{ data: meals }, { count }] = await Promise.all([
      supabase
        .from("refeicoes_salvas")
        .select("*")
        .eq("usuario_id", userId)
        .order("criado_em", { ascending: false }),
      supabase
        .from("treinos_concluidos")
        .select("*", { count: "exact", head: true })
        .eq("usuario_id", userId),
    ]);

    const savedMeals: SavedMeal[] = (meals ?? []).map((m) => ({
      id: m.id,
      type: m.tipo_refeicao as MealType,
      nome: m.nome,
      calorias: Number(m.calorias),
      proteina: Number(m.proteina_g),
      carbo: Number(m.carbo_g),
      gordura: Number(m.gordura_g),
      ingredientes: Array.isArray(m.ingredientes)
        ? (m.ingredientes as Array<{ item: string; qtd?: string; quantidade?: string }>).map((i) => ({
            item: i.item,
            qtd: i.qtd ?? i.quantidade ?? "",
          }))
        : [],
      preparo: m.preparo ?? "",
      savedAt: new Date(m.criado_em).getTime(),
    }));

    setDataState((prev) => ({
      ...prev,
      savedMeals,
      treinosFeitos: count ?? 0,
    }));
    setProfileLoaded(true);
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    void loadAll(session.user.id, session.user.email ?? "");
  }, [session, loadAll]);

  // -------- Computed --------
  const computed = useMemo(() => {
    const idade = calcIdade(data.nascimento);
    const tmb = calcTMB(data);
    const tdee = tmb * ACTIVITY[data.nivel];
    const meta = Math.round(
      data.objetivo === "cutting" ? tdee * 0.8 : tdee * 1.15,
    );
    const proteinaMeta = Math.round(
      data.peso * (data.objetivo === "cutting" ? 2 : 1.8),
    );
    return { idade, tmb, meta, proteinaMeta };
  }, [data]);

  // -------- Auth actions --------
  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: "E-mail ou senha incorretos" };
    return { error: null };
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/` },
    });
    if (error) {
      if (/already|registered|exists/i.test(error.message))
        return { error: "E-mail já cadastrado" };
      return { error: error.message };
    }
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setDataState(DEFAULT_DATA);
    setHasProfile(false);
    setChecked({});
    setCurrentGrupo(null);
    setCurrentMeal(null);
  };

  const saveProfile = async () => {
    if (!session?.user) return { error: "Não autenticado" };
    const tmb = computed.tmb * ACTIVITY[data.nivel];
    const meta =
      data.objetivo === "cutting" ? tmb * 0.8 : tmb * 1.15;
    const payload = {
      id: session.user.id,
      nome: data.nome,
      email: data.email || session.user.email || "",
      sexo: data.sexo === "feminino" ? "F" : "M",
      peso_kg: data.peso,
      altura_cm: data.altura,
      data_nascimento: data.nascimento,
      objetivo: data.objetivo,
      nivel: data.nivel,
      tmb_calculada: Math.round(tmb),
      meta_calorica: Math.round(meta),
    };
    const { error } = await supabase.from("usuarios").upsert(payload);
    if (error) return { error: error.message };
    setHasProfile(true);
    return { error: null };
  };

  const refreshSavedMeals = async () => {
    if (!session?.user) return;
    const { data: meals } = await supabase
      .from("refeicoes_salvas")
      .select("*")
      .eq("usuario_id", session.user.id)
      .order("criado_em", { ascending: false });
    const savedMeals: SavedMeal[] = (meals ?? []).map((m) => ({
      id: m.id,
      type: m.tipo_refeicao as MealType,
      nome: m.nome,
      calorias: Number(m.calorias),
      proteina: Number(m.proteina_g),
      carbo: Number(m.carbo_g),
      gordura: Number(m.gordura_g),
      ingredientes: Array.isArray(m.ingredientes)
        ? (m.ingredientes as Array<{ item: string; qtd?: string; quantidade?: string }>).map((i) => ({
            item: i.item,
            qtd: i.qtd ?? i.quantidade ?? "",
          }))
        : [],
      preparo: m.preparo ?? "",
      savedAt: new Date(m.criado_em).getTime(),
    }));
    setDataState((p) => ({ ...p, savedMeals }));
  };

  const refreshTreinos = async () => {
    if (!session?.user) return;
    const { count } = await supabase
      .from("treinos_concluidos")
      .select("*", { count: "exact", head: true })
      .eq("usuario_id", session.user.id);
    setDataState((p) => ({ ...p, treinosFeitos: count ?? 0 }));
  };

  const saveCurrentMeal = async () => {
    if (!currentMeal || !session?.user) return;
    const { data: inserted, error } = await supabase
      .from("refeicoes_salvas")
      .insert({
        usuario_id: session.user.id,
        nome: currentMeal.nome,
        tipo_refeicao: currentMeal.type,
        ingredientes: currentMeal.ingredientes,
        preparo: currentMeal.preparo,
        calorias: currentMeal.calorias,
        proteina_g: currentMeal.proteina,
        carbo_g: currentMeal.carbo,
        gordura_g: currentMeal.gordura,
      })
      .select()
      .single();
    if (error) {
      pushToast("Erro ao salvar refeição");
      return;
    }
    const saved: SavedMeal = {
      ...currentMeal,
      id: inserted.id,
      savedAt: new Date(inserted.criado_em).getTime(),
    };
    setDataState((p) => ({ ...p, savedMeals: [saved, ...p.savedMeals] }));
    pushToast("Refeição salva!");
  };

  const toggleChecked = (key: string) =>
    setChecked((p) => ({ ...p, [key]: !p[key] }));
  const resetChecked = () => setChecked({});

  return (
    <AppCtx.Provider
      value={{
        session,
        authReady,
        profileLoaded,
        hasProfile,
        data,
        setData,
        signIn,
        signUp,
        signOut,
        saveProfile,
        refreshSavedMeals,
        refreshTreinos,
        toasts,
        pushToast,
        ...computed,
        currentGrupo,
        setCurrentGrupo,
        checked,
        toggleChecked,
        resetChecked,
        currentMeal,
        setCurrentMeal,
        saveCurrentMeal,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export const objetivoLabel: Record<Objetivo, string> = {
  cutting: "Cutting",
  bulking: "Bulking",
};

export const nivelLabel: Record<Nivel, string> = {
  iniciante: "Iniciante",
  intermediario: "Intermediário",
  avancado: "Avançado",
};
