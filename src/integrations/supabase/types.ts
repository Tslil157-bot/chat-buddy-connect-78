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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      business_categories: {
        Row: {
          created_at: string
          description: string
          emoji: string
          group_name: string
          id: string
          label: string
          sort_order: number
          value: string
        }
        Insert: {
          created_at?: string
          description?: string
          emoji?: string
          group_name?: string
          id?: string
          label: string
          sort_order?: number
          value: string
        }
        Update: {
          created_at?: string
          description?: string
          emoji?: string
          group_name?: string
          id?: string
          label?: string
          sort_order?: number
          value?: string
        }
        Relationships: []
      }
      businesses: {
        Row: {
          ai_context: string
          avatar_display_mode: string
          avatar_variant: string
          background_color: string
          business_type: string
          chat_display_mode: string
          chat_reopen_delay_minutes: number
          chat_reopen_mode: string
          chat_steps: Json
          created_at: string
          crm_google_sheets_url: string
          crm_webhook_url: string
          exit_intent_message: string
          id: string
          idle_reminder_message: string
          is_active: boolean
          logo_url: string | null
          name: string
          owner_id: string
          primary_color: string
          promotions: Json
          secondary_color: string
          text_color: string
          updated_at: string
          welcome_message: string
          whatsapp_number: string
        }
        Insert: {
          ai_context?: string
          avatar_display_mode?: string
          avatar_variant?: string
          background_color?: string
          business_type?: string
          chat_display_mode?: string
          chat_reopen_delay_minutes?: number
          chat_reopen_mode?: string
          chat_steps?: Json
          created_at?: string
          crm_google_sheets_url?: string
          crm_webhook_url?: string
          exit_intent_message?: string
          id?: string
          idle_reminder_message?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          owner_id: string
          primary_color?: string
          promotions?: Json
          secondary_color?: string
          text_color?: string
          updated_at?: string
          welcome_message?: string
          whatsapp_number: string
        }
        Update: {
          ai_context?: string
          avatar_display_mode?: string
          avatar_variant?: string
          background_color?: string
          business_type?: string
          chat_display_mode?: string
          chat_reopen_delay_minutes?: number
          chat_reopen_mode?: string
          chat_steps?: Json
          created_at?: string
          crm_google_sheets_url?: string
          crm_webhook_url?: string
          exit_intent_message?: string
          id?: string
          idle_reminder_message?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          owner_id?: string
          primary_color?: string
          promotions?: Json
          secondary_color?: string
          text_color?: string
          updated_at?: string
          welcome_message?: string
          whatsapp_number?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      feedback_responses: {
        Row: {
          comments: string | null
          created_at: string
          ease_of_use_rating: number | null
          email: string | null
          id: string
          overall_rating: number
          recommend_rating: number | null
          source: string | null
          user_id: string | null
        }
        Insert: {
          comments?: string | null
          created_at?: string
          ease_of_use_rating?: number | null
          email?: string | null
          id?: string
          overall_rating: number
          recommend_rating?: number | null
          source?: string | null
          user_id?: string | null
        }
        Update: {
          comments?: string | null
          created_at?: string
          ease_of_use_rating?: number | null
          email?: string | null
          id?: string
          overall_rating?: number
          recommend_rating?: number | null
          source?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          business_id: string
          chat_history: Json
          collected_data: Json
          created_at: string
          id: string
          source_url: string | null
          time_on_page_seconds: number | null
          trigger_type: string
        }
        Insert: {
          business_id: string
          chat_history?: Json
          collected_data?: Json
          created_at?: string
          id?: string
          source_url?: string | null
          time_on_page_seconds?: number | null
          trigger_type?: string
        }
        Update: {
          business_id?: string
          chat_history?: Json
          collected_data?: Json
          created_at?: string
          id?: string
          source_url?: string | null
          time_on_page_seconds?: number | null
          trigger_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses_public"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          activated_at: string | null
          business_id: string | null
          created_at: string
          customer_email: string
          customer_name: string
          customer_website: string | null
          detected_category: string | null
          id: string
          plan: string
          status: string
          trial_end_date: string
          trial_start_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activated_at?: string | null
          business_id?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_website?: string | null
          detected_category?: string | null
          id?: string
          plan?: string
          status?: string
          trial_end_date?: string
          trial_start_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activated_at?: string | null
          business_id?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_website?: string | null
          detected_category?: string | null
          id?: string
          plan?: string
          status?: string
          trial_end_date?: string
          trial_start_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses_public"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      businesses_public: {
        Row: {
          ai_context: string | null
          avatar_display_mode: string | null
          avatar_variant: string | null
          background_color: string | null
          business_type: string | null
          chat_display_mode: string | null
          chat_reopen_delay_minutes: number | null
          chat_reopen_mode: string | null
          chat_steps: Json | null
          exit_intent_message: string | null
          id: string | null
          idle_reminder_message: string | null
          is_active: boolean | null
          logo_url: string | null
          name: string | null
          primary_color: string | null
          promotions: Json | null
          secondary_color: string | null
          text_color: string | null
          welcome_message: string | null
        }
        Insert: {
          ai_context?: string | null
          avatar_display_mode?: string | null
          avatar_variant?: string | null
          background_color?: string | null
          business_type?: string | null
          chat_display_mode?: string | null
          chat_reopen_delay_minutes?: number | null
          chat_reopen_mode?: string | null
          chat_steps?: Json | null
          exit_intent_message?: string | null
          id?: string | null
          idle_reminder_message?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          name?: string | null
          primary_color?: string | null
          promotions?: Json | null
          secondary_color?: string | null
          text_color?: string | null
          welcome_message?: string | null
        }
        Update: {
          ai_context?: string | null
          avatar_display_mode?: string | null
          avatar_variant?: string | null
          background_color?: string | null
          business_type?: string | null
          chat_display_mode?: string | null
          chat_reopen_delay_minutes?: number | null
          chat_reopen_mode?: string | null
          chat_steps?: Json | null
          exit_intent_message?: string | null
          id?: string | null
          idle_reminder_message?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          name?: string | null
          primary_color?: string | null
          promotions?: Json | null
          secondary_color?: string | null
          text_color?: string | null
          welcome_message?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      check_business_lead_limit: {
        Args: { p_business_id: string }
        Returns: Json
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "owner"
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
    Enums: {
      app_role: ["admin", "owner"],
    },
  },
} as const
