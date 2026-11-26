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
      ai_tools: {
        Row: {
          activation: string
          active: boolean
          created_at: string
          description: string
          external_id: string | null
          id: number
          image: string
          important_note: string | null
          name: string
          price: string
          sort_order: number
          synced_at: string | null
          updated_at: string
          validity: string
        }
        Insert: {
          activation?: string
          active?: boolean
          created_at?: string
          description?: string
          external_id?: string | null
          id?: number
          image?: string
          important_note?: string | null
          name: string
          price?: string
          sort_order?: number
          synced_at?: string | null
          updated_at?: string
          validity?: string
        }
        Update: {
          activation?: string
          active?: boolean
          created_at?: string
          description?: string
          external_id?: string | null
          id?: number
          image?: string
          important_note?: string | null
          name?: string
          price?: string
          sort_order?: number
          synced_at?: string | null
          updated_at?: string
          validity?: string
        }
        Relationships: []
      }
      blogs: {
        Row: {
          author: string
          category: string
          content: string
          created_at: string
          excerpt: string
          id: number
          image: string
          published: boolean
          published_at: string
          read_time: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          author?: string
          category?: string
          content?: string
          created_at?: string
          excerpt?: string
          id?: number
          image?: string
          published?: boolean
          published_at?: string
          read_time?: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          category?: string
          content?: string
          created_at?: string
          excerpt?: string
          id?: number
          image?: string
          published?: boolean
          published_at?: string
          read_time?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      brand_rules: {
        Row: {
          created_at: string
          domain: string
          id: number
          notes: string | null
          pattern: string
          priority: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          domain: string
          id?: number
          notes?: string | null
          pattern: string
          priority?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: number
          notes?: string | null
          pattern?: string
          priority?: number
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          created_at: string
          discount_code: string | null
          discount_pct: number | null
          first_seen_at: string
          id: string
          last_seen_at: string
          name: string | null
          notes: string | null
          phone: string
          source_path: string | null
          updated_at: string
          visitor_id: string | null
          whatsapp_sent_at: string | null
        }
        Insert: {
          created_at?: string
          discount_code?: string | null
          discount_pct?: number | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          name?: string | null
          notes?: string | null
          phone: string
          source_path?: string | null
          updated_at?: string
          visitor_id?: string | null
          whatsapp_sent_at?: string | null
        }
        Update: {
          created_at?: string
          discount_code?: string | null
          discount_pct?: number | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          name?: string | null
          notes?: string | null
          phone?: string
          source_path?: string | null
          updated_at?: string
          visitor_id?: string | null
          whatsapp_sent_at?: string | null
        }
        Relationships: []
      }
      media: {
        Row: {
          alt_text: string | null
          created_at: string
          id: number
          mime_type: string | null
          name: string
          path: string
          size_bytes: number | null
          url: string
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: number
          mime_type?: string | null
          name?: string
          path: string
          size_bytes?: number | null
          url: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: number
          mime_type?: string | null
          name?: string
          path?: string
          size_bytes?: number | null
          url?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number
          created_at: string
          currency: string
          email: string
          expires_at: string | null
          full_name: string
          id: string
          items: Json
          order_id: string
          pay_url: string | null
          phone: string
          plan_snapshot: Json | null
          product_summary: string
          raw_callback: Json | null
          reminder_sent_at: string | null
          signature_verified: boolean
          status: string
          txn_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          email: string
          expires_at?: string | null
          full_name: string
          id?: string
          items: Json
          order_id: string
          pay_url?: string | null
          phone: string
          plan_snapshot?: Json | null
          product_summary: string
          raw_callback?: Json | null
          reminder_sent_at?: string | null
          signature_verified?: boolean
          status?: string
          txn_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          email?: string
          expires_at?: string | null
          full_name?: string
          id?: string
          items?: Json
          order_id?: string
          pay_url?: string | null
          phone?: string
          plan_snapshot?: Json | null
          product_summary?: string
          raw_callback?: Json | null
          reminder_sent_at?: string | null
          signature_verified?: boolean
          status?: string
          txn_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      page_views: {
        Row: {
          country: string | null
          created_at: string
          device: string | null
          id: number
          path: string
          referrer: string | null
          user_agent: string | null
          visitor_id: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string
          device?: string | null
          id?: number
          path: string
          referrer?: string | null
          user_agent?: string | null
          visitor_id?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          device?: string | null
          id?: number
          path?: string
          referrer?: string | null
          user_agent?: string | null
          visitor_id?: string | null
        }
        Relationships: []
      }
      product_clicks: {
        Row: {
          country: string | null
          created_at: string
          device: string | null
          id: number
          product_id: number | null
          product_name: string | null
          source_path: string | null
          visitor_id: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string
          device?: string | null
          id?: number
          product_id?: number | null
          product_name?: string | null
          source_path?: string | null
          visitor_id?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          device?: string | null
          id?: number
          product_id?: number | null
          product_name?: string | null
          source_path?: string | null
          visitor_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          button_text: string
          category: string
          created_at: string
          description: string
          external_id: string | null
          external_url: string
          id: number
          image: string
          image_alt: string | null
          important_note: string | null
          is_hot_selling: boolean | null
          name: string
          og_image_url: string | null
          regular_price: number
          sale_price: number | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          slug: string | null
          synced_at: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          button_text?: string
          category?: string
          created_at?: string
          description?: string
          external_id?: string | null
          external_url?: string
          id: number
          image?: string
          image_alt?: string | null
          important_note?: string | null
          is_hot_selling?: boolean | null
          name: string
          og_image_url?: string | null
          regular_price?: number
          sale_price?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          synced_at?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          button_text?: string
          category?: string
          created_at?: string
          description?: string
          external_id?: string | null
          external_url?: string
          id?: number
          image?: string
          image_alt?: string | null
          important_note?: string | null
          is_hot_selling?: boolean | null
          name?: string
          og_image_url?: string | null
          regular_price?: number
          sale_price?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          synced_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      sync_runs: {
        Row: {
          attempt: number
          duration_ms: number | null
          error: string | null
          etag: string | null
          finished_at: string | null
          id: number
          logs: Json
          products_added: number
          products_archived: number
          products_updated: number
          retry_of: number | null
          source: string
          started_at: string
          status: string
          tools_added: number
          tools_archived: number
          tools_updated: number
          trigger: string
        }
        Insert: {
          attempt?: number
          duration_ms?: number | null
          error?: string | null
          etag?: string | null
          finished_at?: string | null
          id?: number
          logs?: Json
          products_added?: number
          products_archived?: number
          products_updated?: number
          retry_of?: number | null
          source?: string
          started_at?: string
          status?: string
          tools_added?: number
          tools_archived?: number
          tools_updated?: number
          trigger?: string
        }
        Update: {
          attempt?: number
          duration_ms?: number | null
          error?: string | null
          etag?: string | null
          finished_at?: string | null
          id?: number
          logs?: Json
          products_added?: number
          products_archived?: number
          products_updated?: number
          retry_of?: number | null
          source?: string
          started_at?: string
          status?: string
          tools_added?: number
          tools_archived?: number
          tools_updated?: number
          trigger?: string
        }
        Relationships: [
          {
            foreignKeyName: "sync_runs_retry_of_fkey"
            columns: ["retry_of"]
            isOneToOne: false
            referencedRelation: "sync_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_secrets: {
        Row: {
          created_at: string
          key: string
          value: string
        }
        Insert: {
          created_at?: string
          key: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      promote_first_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
