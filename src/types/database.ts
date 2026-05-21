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
      banners: {
        Row: {
          activo: boolean
          created_at: string
          enlace: string | null
          id: string
          imagen_url: string
          orden: number
          rifa_id: string | null
          subtitulo: string | null
          titulo: string
          updated_at: string
        }
        Insert: {
          activo?: boolean
          created_at?: string
          enlace?: string | null
          id?: string
          imagen_url: string
          orden?: number
          rifa_id?: string | null
          subtitulo?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          enlace?: string | null
          id?: string
          imagen_url?: string
          orden?: number
          rifa_id?: string | null
          subtitulo?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "banners_rifa_id_fkey"
            columns: ["rifa_id"]
            isOneToOne: false
            referencedRelation: "rifas"
            referencedColumns: ["id"]
          },
        ]
      }
      colaboradores: {
        Row: {
          activo: boolean
          created_at: string
          email: string | null
          id: string
          nombre: string
          notas: string | null
          organizador_id: string
          telefono: string | null
          updated_at: string
        }
        Insert: {
          activo?: boolean
          created_at?: string
          email?: string | null
          id?: string
          nombre: string
          notas?: string | null
          organizador_id: string
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          email?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          organizador_id?: string
          telefono?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "colaboradores_organizador_id_fkey"
            columns: ["organizador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      asignaciones_lista: {
        Row: {
          colaborador_id: string
          created_at: string
          devuelto_por: string | null
          estado: string
          fecha_asignacion: string
          fecha_devolucion: string | null
          id: string
          lista_id: string
          notas: string | null
          numero_serie_desde: number
          numero_serie_hasta: number
          updated_at: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          devuelto_por?: string | null
          estado?: string
          fecha_asignacion?: string
          fecha_devolucion?: string | null
          id?: string
          lista_id: string
          notas?: string | null
          numero_serie_desde: number
          numero_serie_hasta: number
          updated_at?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          devuelto_por?: string | null
          estado?: string
          fecha_asignacion?: string
          fecha_devolucion?: string | null
          id?: string
          lista_id?: string
          notas?: string | null
          numero_serie_desde?: number
          numero_serie_hasta?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asignaciones_lista_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asignaciones_lista_devuelto_por_fkey"
            columns: ["devuelto_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asignaciones_lista_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "listas_rifas"
            referencedColumns: ["id"]
          },
        ]
      }
      compras: {
        Row: {
          cantidad_numeros: number
          comprador_email: string
          comprador_id: string | null
          comprador_nombre: string
          comprador_phone: string | null
          comprobante_url: string | null
          confirmado_at: string | null
          confirmado_por: string | null
          created_at: string
          estado_pago: string
          id: string
          lista_id: string | null
          metodo_pago: string | null
          monto_total: number
          notas: string | null
          rifa_id: string | null
          tipo: string
          updated_at: string
        }
        Insert: {
          cantidad_numeros: number
          comprador_email: string
          comprador_id?: string | null
          comprador_nombre: string
          comprador_phone?: string | null
          comprobante_url?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          created_at?: string
          estado_pago?: string
          id?: string
          lista_id?: string | null
          metodo_pago?: string | null
          monto_total: number
          notas?: string | null
          rifa_id?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          cantidad_numeros?: number
          comprador_email?: string
          comprador_id?: string | null
          comprador_nombre?: string
          comprador_phone?: string | null
          comprobante_url?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          created_at?: string
          estado_pago?: string
          id?: string
          lista_id?: string | null
          metodo_pago?: string | null
          monto_total?: number
          notas?: string | null
          rifa_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "compras_comprador_id_fkey"
            columns: ["comprador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_confirmado_por_fkey"
            columns: ["confirmado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "listas_rifas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_rifa_id_fkey"
            columns: ["rifa_id"]
            isOneToOne: false
            referencedRelation: "rifas"
            referencedColumns: ["id"]
          },
        ]
      }
      listas_rifas: {
        Row: {
          created_at: string
          datos_pdf: Json | null
          descripcion: string | null
          estado: string
          fecha_sorteo: string | null
          id: string
          imagen_url: string | null
          modo_venta: string
          numeros_por_lista: number
          organizador_id: string
          precio_numero: number
          premio: string | null
          titulo: string
          total_listas: number
          updated_at: string
          url_pdf: string | null
        }
        Insert: {
          created_at?: string
          datos_pdf?: Json | null
          descripcion?: string | null
          estado?: string
          fecha_sorteo?: string | null
          id?: string
          imagen_url?: string | null
          modo_venta?: string
          numeros_por_lista: number
          organizador_id: string
          precio_numero: number
          premio?: string | null
          titulo: string
          total_listas: number
          updated_at?: string
          url_pdf?: string | null
        }
        Update: {
          created_at?: string
          datos_pdf?: Json | null
          descripcion?: string | null
          estado?: string
          fecha_sorteo?: string | null
          id?: string
          imagen_url?: string | null
          modo_venta?: string
          numeros_por_lista?: number
          organizador_id?: string
          precio_numero?: number
          premio?: string | null
          titulo?: string
          total_listas?: number
          updated_at?: string
          url_pdf?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listas_rifas_organizador_id_fkey"
            columns: ["organizador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      numeros_lista: {
        Row: {
          colaborador_id: string | null
          compra_id: string | null
          comprador_email: string | null
          comprador_id: string | null
          comprador_nombre: string | null
          comprador_phone: string | null
          created_at: string
          estado: string
          id: string
          lista_id: string
          numero_serie: number
          numero_valor: number
          reservado_hasta: string | null
          updated_at: string
        }
        Insert: {
          colaborador_id?: string | null
          compra_id?: string | null
          comprador_email?: string | null
          comprador_id?: string | null
          comprador_nombre?: string | null
          comprador_phone?: string | null
          created_at?: string
          estado?: string
          id?: string
          lista_id: string
          numero_serie: number
          numero_valor: number
          reservado_hasta?: string | null
          updated_at?: string
        }
        Update: {
          colaborador_id?: string | null
          compra_id?: string | null
          comprador_email?: string | null
          comprador_id?: string | null
          comprador_nombre?: string | null
          comprador_phone?: string | null
          created_at?: string
          estado?: string
          id?: string
          lista_id?: string
          numero_serie?: number
          numero_valor?: number
          reservado_hasta?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "numeros_lista_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "numeros_lista_comprador_id_fkey"
            columns: ["comprador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "numeros_lista_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "listas_rifas"
            referencedColumns: ["id"]
          },
        ]
      }
      numeros_rifa: {
        Row: {
          compra_id: string | null
          comprador_email: string | null
          comprador_id: string | null
          comprador_nombre: string | null
          comprador_phone: string | null
          created_at: string
          estado: string
          id: string
          numero: number
          reservado_hasta: string | null
          rifa_id: string
          updated_at: string
        }
        Insert: {
          compra_id?: string | null
          comprador_email?: string | null
          comprador_id?: string | null
          comprador_nombre?: string | null
          comprador_phone?: string | null
          created_at?: string
          estado?: string
          id?: string
          numero: number
          reservado_hasta?: string | null
          rifa_id: string
          updated_at?: string
        }
        Update: {
          compra_id?: string | null
          comprador_email?: string | null
          comprador_id?: string | null
          comprador_nombre?: string | null
          comprador_phone?: string | null
          created_at?: string
          estado?: string
          id?: string
          numero?: number
          reservado_hasta?: string | null
          rifa_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "numeros_rifa_comprador_id_fkey"
            columns: ["comprador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "numeros_rifa_rifa_id_fkey"
            columns: ["rifa_id"]
            isOneToOne: false
            referencedRelation: "rifas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      rifas: {
        Row: {
          created_at: string
          descripcion: string | null
          estado: string
          fecha_sorteo: string | null
          id: string
          imagen_url: string | null
          notas: string | null
          organizador_id: string
          precio_numero: number
          premio: string | null
          premios: Json | null
          titulo: string
          total_numeros: number
          updated_at: string
          winner_id: string | null
          winner_numero: number | null
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          estado?: string
          fecha_sorteo?: string | null
          id?: string
          imagen_url?: string | null
          notas?: string | null
          organizador_id: string
          precio_numero: number
          premio?: string | null
          premios?: Json | null
          titulo: string
          total_numeros: number
          updated_at?: string
          winner_id?: string | null
          winner_numero?: number | null
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          estado?: string
          fecha_sorteo?: string | null
          id?: string
          imagen_url?: string | null
          notas?: string | null
          organizador_id?: string
          precio_numero?: number
          premio?: string | null
          premios?: Json | null
          titulo?: string
          total_numeros?: number
          updated_at?: string
          winner_id?: string | null
          winner_numero?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rifas_organizador_id_fkey"
            columns: ["organizador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rifas_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rifa_colaboradores: {
        Row: {
          activo: boolean
          colaborador_id: string
          created_at: string
          id: string
          lista_id: string | null
          notas: string | null
          rifa_id: string | null
          updated_at: string
        }
        Insert: {
          activo?: boolean
          colaborador_id: string
          created_at?: string
          id?: string
          lista_id?: string | null
          notas?: string | null
          rifa_id?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          colaborador_id?: string
          created_at?: string
          id?: string
          lista_id?: string | null
          notas?: string | null
          rifa_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rifa_colaboradores_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rifa_colaboradores_rifa_id_fkey"
            columns: ["rifa_id"]
            isOneToOne: false
            referencedRelation: "rifas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rifa_colaboradores_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "listas_rifas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      confirmar_pago_compra: {
        Args: { p_compra_id: string; p_confirmado_por: string }
        Returns: undefined
      }
      generar_numeros_lista: {
        Args: { lista_uuid: string }
        Returns: undefined
      }
      generar_numeros_rifa: { Args: { rifa_uuid: string }; Returns: undefined }
      is_admin: { Args: never; Returns: boolean }
      is_organizador: { Args: never; Returns: boolean }
      limpiar_reservas_expiradas: { Args: never; Returns: undefined }
      realizar_sorteo: { Args: { p_rifa_id: string }; Returns: number }
      reservar_numeros: {
        Args: {
          p_compra_id: string
          p_comprador_email: string
          p_comprador_nombre: string
          p_comprador_phone: string
          p_numeros: number[]
          p_rifa_id: string
        }
        Returns: undefined
      }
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
