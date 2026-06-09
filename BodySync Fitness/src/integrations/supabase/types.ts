export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      avaliacoes_tarefa: {
        Row: {
          id: string
          nota: number
          tarefa: string
          timestamp: string
          usuario_id: string
        }
        Insert: {
          id?: string
          nota: number
          tarefa: string
          timestamp?: string
          usuario_id: string
        }
        Update: {
          id?: string
          nota?: number
          tarefa?: string
          timestamp?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "avaliacoes_tarefa_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      exercicios: {
        Row: {
          descanso_segundos: number
          descricao: string
          gif_url: string | null
          grupo_muscular: string
          id: string
          nivel: string
          nome: string
          repeticoes: string
          series: number
        }
        Insert: {
          descanso_segundos: number
          descricao?: string
          gif_url?: string | null
          grupo_muscular: string
          id?: string
          nivel?: string
          nome: string
          repeticoes: string
          series: number
        }
        Update: {
          descanso_segundos?: number
          descricao?: string
          gif_url?: string | null
          grupo_muscular?: string
          id?: string
          nivel?: string
          nome?: string
          repeticoes?: string
          series?: number
        }
        Relationships: []
      }
      ficha_usuario: {
        Row: {
          atualizado_em: string
          criado_em: string
          exercicio_id: string
          grupo_muscular: string
          id: string
          posicao: number
          usuario_id: string
        }
        Insert: {
          atualizado_em?: string
          criado_em?: string
          exercicio_id: string
          grupo_muscular: string
          id?: string
          posicao: number
          usuario_id: string
        }
        Update: {
          atualizado_em?: string
          criado_em?: string
          exercicio_id?: string
          grupo_muscular?: string
          id?: string
          posicao?: number
          usuario_id?: string
        }
        Relationships: []
      }
      metricas_uso: {
        Row: {
          acao: string
          duracao_ms: number | null
          id: string
          sessao_id: string
          tela: string
          timestamp: string
          usuario_id: string
        }
        Insert: {
          acao?: string
          duracao_ms?: number | null
          id?: string
          sessao_id?: string
          tela?: string
          timestamp?: string
          usuario_id: string
        }
        Update: {
          acao?: string
          duracao_ms?: number | null
          id?: string
          sessao_id?: string
          tela?: string
          timestamp?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "metricas_uso_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      refeicoes_salvas: {
        Row: {
          calorias: number
          carbo_g: number
          criado_em: string
          gordura_g: number
          id: string
          ingredientes: Json
          nome: string
          preparo: string
          proteina_g: number
          tipo_refeicao: string
          usuario_id: string
        }
        Insert: {
          calorias?: number
          carbo_g?: number
          criado_em?: string
          gordura_g?: number
          id?: string
          ingredientes?: Json
          nome: string
          preparo?: string
          proteina_g?: number
          tipo_refeicao: string
          usuario_id: string
        }
        Update: {
          calorias?: number
          carbo_g?: number
          criado_em?: string
          gordura_g?: number
          id?: string
          ingredientes?: Json
          nome?: string
          preparo?: string
          proteina_g?: number
          tipo_refeicao?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "refeicoes_salvas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      substituicoes_exercicios: {
        Row: {
          data_substituicao: string
          dias_com_ficha_original: number
          exercicio_original_id: string | null
          exercicio_original_nome: string
          exercicio_substituto_id: string | null
          exercicio_substituto_nome: string
          grupo_muscular: string
          id: string
          usuario_id: string
        }
        Insert: {
          data_substituicao?: string
          dias_com_ficha_original?: number
          exercicio_original_id?: string | null
          exercicio_original_nome: string
          exercicio_substituto_id?: string | null
          exercicio_substituto_nome: string
          grupo_muscular: string
          id?: string
          usuario_id: string
        }
        Update: {
          data_substituicao?: string
          dias_com_ficha_original?: number
          exercicio_original_id?: string | null
          exercicio_original_nome?: string
          exercicio_substituto_id?: string | null
          exercicio_substituto_nome?: string
          grupo_muscular?: string
          id?: string
          usuario_id?: string
        }
        Relationships: []
      }
      treinos_concluidos: {
        Row: {
          data_conclusao: string
          exercicios_concluidos: number
          grupo_muscular: string
          id: string
          usuario_id: string
        }
        Insert: {
          data_conclusao?: string
          exercicios_concluidos?: number
          grupo_muscular: string
          id?: string
          usuario_id: string
        }
        Update: {
          data_conclusao?: string
          exercicios_concluidos?: number
          grupo_muscular?: string
          id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "treinos_concluidos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          altura_cm: number
          avatar_url: string | null
          criado_em: string
          data_nascimento: string
          email: string
          id: string
          meta_calorica: number
          nivel: string
          nome: string
          notificacoes_ativas: boolean
          objetivo: string
          peso_kg: number
          sexo: string
          tmb_calculada: number
        }
        Insert: {
          altura_cm?: number
          avatar_url?: string | null
          criado_em?: string
          data_nascimento?: string
          email?: string
          id: string
          meta_calorica?: number
          nivel?: string
          nome?: string
          notificacoes_ativas?: boolean
          objetivo?: string
          peso_kg?: number
          sexo?: string
          tmb_calculada?: number
        }
        Update: {
          altura_cm?: number
          avatar_url?: string | null
          criado_em?: string
          data_nascimento?: string
          email?: string
          id?: string
          meta_calorica?: number
          nivel?: string
          nome?: string
          notificacoes_ativas?: boolean
          objetivo?: string
          peso_kg?: number
          sexo?: string
          tmb_calculada?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
