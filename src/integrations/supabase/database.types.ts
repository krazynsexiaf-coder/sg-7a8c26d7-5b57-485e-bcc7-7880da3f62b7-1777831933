 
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
      chat_messages: {
        Row: {
          created_at: string | null
          id: string
          is_quote: boolean | null
          message_text: string
          photo_url: string | null
          quote_amount: number | null
          read: boolean | null
          receiver_id: string
          sender_id: string
          task_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_quote?: boolean | null
          message_text: string
          photo_url?: string | null
          quote_amount?: number | null
          read?: boolean | null
          receiver_id: string
          sender_id: string
          task_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_quote?: boolean | null
          message_text?: string
          photo_url?: string | null
          quote_amount?: number | null
          read?: boolean | null
          receiver_id?: string
          sender_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_issues: {
        Row: {
          assigned_to: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          photo_url: string | null
          priority: string
          property_name: string
          status: string
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          photo_url?: string | null
          priority: string
          property_name: string
          status?: string
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          photo_url?: string | null
          priority?: string
          property_name?: string
          status?: string
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      material_alternatives: {
        Row: {
          affiliate_link: string | null
          alternative_name: string
          alternative_type: string
          created_at: string | null
          id: string
          material_name: string
          price_difference: number | null
          task_id: string
          trade_offs: string | null
        }
        Insert: {
          affiliate_link?: string | null
          alternative_name: string
          alternative_type: string
          created_at?: string | null
          id?: string
          material_name: string
          price_difference?: number | null
          task_id: string
          trade_offs?: string | null
        }
        Update: {
          affiliate_link?: string | null
          alternative_name?: string
          alternative_type?: string
          created_at?: string | null
          id?: string
          material_name?: string
          price_difference?: number | null
          task_id?: string
          trade_offs?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "material_alternatives_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          link: string | null
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          link?: string | null
          message: string
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          link?: string | null
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      professionals: {
        Row: {
          business_name: string
          created_at: string | null
          description: string | null
          featured: boolean | null
          hourly_rate: number | null
          id: string
          location: string | null
          phone: string | null
          portfolio_images: string[] | null
          rating: number | null
          service_types: string[] | null
          total_reviews: number | null
          updated_at: string | null
          user_id: string
          verified: boolean | null
          website: string | null
        }
        Insert: {
          business_name: string
          created_at?: string | null
          description?: string | null
          featured?: boolean | null
          hourly_rate?: number | null
          id?: string
          location?: string | null
          phone?: string | null
          portfolio_images?: string[] | null
          rating?: number | null
          service_types?: string[] | null
          total_reviews?: number | null
          updated_at?: string | null
          user_id: string
          verified?: boolean | null
          website?: string | null
        }
        Update: {
          business_name?: string
          created_at?: string | null
          description?: string | null
          featured?: boolean | null
          hourly_rate?: number | null
          id?: string
          location?: string | null
          phone?: string | null
          portfolio_images?: string[] | null
          rating?: number | null
          service_types?: string[] | null
          total_reviews?: number | null
          updated_at?: string | null
          user_id?: string
          verified?: boolean | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "professionals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      project_comments: {
        Row: {
          comment_text: string
          created_at: string | null
          id: string
          project_id: string
          user_id: string
        }
        Insert: {
          comment_text: string
          created_at?: string | null
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          comment_text?: string
          created_at?: string | null
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_comments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "project_gallery"
            referencedColumns: ["id"]
          },
        ]
      }
      project_gallery: {
        Row: {
          after_photo_url: string | null
          before_photo_url: string | null
          cost_saved: number | null
          created_at: string | null
          description: string | null
          difficulty_rating: number | null
          id: string
          is_public: boolean | null
          task_id: string
          time_spent_hours: number | null
          title: string
          updated_at: string | null
          upvotes: number | null
          user_id: string
          views: number | null
        }
        Insert: {
          after_photo_url?: string | null
          before_photo_url?: string | null
          cost_saved?: number | null
          created_at?: string | null
          description?: string | null
          difficulty_rating?: number | null
          id?: string
          is_public?: boolean | null
          task_id: string
          time_spent_hours?: number | null
          title: string
          updated_at?: string | null
          upvotes?: number | null
          user_id: string
          views?: number | null
        }
        Update: {
          after_photo_url?: string | null
          before_photo_url?: string | null
          cost_saved?: number | null
          created_at?: string | null
          description?: string | null
          difficulty_rating?: number | null
          id?: string
          is_public?: boolean | null
          task_id?: string
          time_spent_hours?: number | null
          title?: string
          updated_at?: string | null
          upvotes?: number | null
          user_id?: string
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "project_gallery_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      project_upvotes: {
        Row: {
          created_at: string | null
          id: string
          project_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_upvotes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "project_gallery"
            referencedColumns: ["id"]
          },
        ]
      }
      seasonal_alerts: {
        Row: {
          alert_type: string
          created_at: string | null
          description: string | null
          frequency_months: number | null
          id: string
          is_active: boolean | null
          last_completed: string | null
          next_due: string | null
          season: string | null
          title: string
          user_id: string
        }
        Insert: {
          alert_type: string
          created_at?: string | null
          description?: string | null
          frequency_months?: number | null
          id?: string
          is_active?: boolean | null
          last_completed?: string | null
          next_due?: string | null
          season?: string | null
          title: string
          user_id: string
        }
        Update: {
          alert_type?: string
          created_at?: string | null
          description?: string | null
          frequency_months?: number | null
          id?: string
          is_active?: boolean | null
          last_completed?: string | null
          next_due?: string | null
          season?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      step_verifications: {
        Row: {
          ai_feedback: string | null
          ai_verification_result: string | null
          created_at: string | null
          id: string
          step_number: number
          task_id: string
          user_photo_url: string
          verified_at: string | null
        }
        Insert: {
          ai_feedback?: string | null
          ai_verification_result?: string | null
          created_at?: string | null
          id?: string
          step_number: number
          task_id: string
          user_photo_url: string
          verified_at?: string | null
        }
        Update: {
          ai_feedback?: string | null
          ai_verification_result?: string | null
          created_at?: string | null
          id?: string
          step_number?: number
          task_id?: string
          user_photo_url?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "step_verifications_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_guides: {
        Row: {
          created_at: string | null
          difficulty_level: string | null
          id: string
          materials: Json
          professional_cost_estimate: string | null
          professional_time_estimate: string | null
          steps: Json
          task_id: string
          time_estimate: string | null
          total_material_cost: number | null
        }
        Insert: {
          created_at?: string | null
          difficulty_level?: string | null
          id?: string
          materials?: Json
          professional_cost_estimate?: string | null
          professional_time_estimate?: string | null
          steps?: Json
          task_id: string
          time_estimate?: string | null
          total_material_cost?: number | null
        }
        Update: {
          created_at?: string | null
          difficulty_level?: string | null
          id?: string
          materials?: Json
          professional_cost_estimate?: string | null
          professional_time_estimate?: string | null
          steps?: Json
          task_id?: string
          time_estimate?: string | null
          total_material_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "task_guides_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          audio_url: string | null
          created_at: string | null
          description: string | null
          id: string
          photo_url: string | null
          status: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          audio_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          photo_url?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          audio_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          photo_url?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string | null
          id: string
          member_email: string
          member_id: string | null
          owner_id: string
          role: string
          status: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          member_email: string
          member_id?: string | null
          owner_id: string
          role?: string
          status?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          member_email?: string
          member_id?: string | null
          owner_id?: string
          role?: string
          status?: string
        }
        Relationships: []
      }
      user_home_profiles: {
        Row: {
          climate_zone: string | null
          created_at: string | null
          has_hvac: boolean | null
          has_lawn: boolean | null
          has_pool: boolean | null
          house_age: number | null
          id: string
          location: string | null
          roof_age: number | null
          square_footage: number | null
          updated_at: string | null
          user_id: string
          water_heater_age: number | null
        }
        Insert: {
          climate_zone?: string | null
          created_at?: string | null
          has_hvac?: boolean | null
          has_lawn?: boolean | null
          has_pool?: boolean | null
          house_age?: number | null
          id?: string
          location?: string | null
          roof_age?: number | null
          square_footage?: number | null
          updated_at?: string | null
          user_id: string
          water_heater_age?: number | null
        }
        Update: {
          climate_zone?: string | null
          created_at?: string | null
          has_hvac?: boolean | null
          has_lawn?: boolean | null
          has_pool?: boolean | null
          house_age?: number | null
          id?: string
          location?: string | null
          roof_age?: number | null
          square_footage?: number | null
          updated_at?: string | null
          user_id?: string
          water_heater_age?: number | null
        }
        Relationships: []
      }
      user_tiers: {
        Row: {
          created_at: string | null
          current_period_end: string | null
          id: string
          is_one_time: boolean | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          tasks_this_month: number | null
          tier_level: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          current_period_end?: string | null
          id?: string
          is_one_time?: boolean | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          tasks_this_month?: number | null
          tier_level: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_period_end?: string | null
          id?: string
          is_one_time?: boolean | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          tasks_this_month?: number | null
          tier_level?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      decrement_upvotes: { Args: { project_id: string }; Returns: undefined }
      increment_upvotes: { Args: { project_id: string }; Returns: undefined }
      increment_views: { Args: { project_id: string }; Returns: undefined }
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
