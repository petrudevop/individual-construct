export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      contact_settings: {
        Row: {
          address: string | null;
          created_at: string;
          email: string | null;
          facebook_url: string | null;
          google_maps_url: string | null;
          id: number;
          instagram_url: string | null;
          phone_primary: string | null;
          phone_secondary: string | null;
          tiktok_url: string | null;
          updated_at: string;
          whatsapp_number: string | null;
          working_hours: string | null;
        };
        Insert: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          facebook_url?: string | null;
          google_maps_url?: string | null;
          id?: number;
          instagram_url?: string | null;
          phone_primary?: string | null;
          phone_secondary?: string | null;
          tiktok_url?: string | null;
          updated_at?: string;
          whatsapp_number?: string | null;
          working_hours?: string | null;
        };
        Update: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          facebook_url?: string | null;
          google_maps_url?: string | null;
          id?: number;
          instagram_url?: string | null;
          phone_primary?: string | null;
          phone_secondary?: string | null;
          tiktok_url?: string | null;
          updated_at?: string;
          whatsapp_number?: string | null;
          working_hours?: string | null;
        };
        Relationships: [];
      };
      gallery: {
        Row: {
          category: string | null;
          created_at: string;
          description: string | null;
          id: string;
          image_path: string;
          is_active: boolean;
          sort_order: number;
          title: string | null;
          updated_at: string;
        };
        Insert: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          image_path: string;
          is_active?: boolean;
          sort_order?: number;
          title?: string | null;
          updated_at?: string;
        };
        Update: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          image_path?: string;
          is_active?: boolean;
          sort_order?: number;
          title?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      homepage_content: {
        Row: {
          about_image: string | null;
          about_stat1_label: string;
          about_stat1_value: string;
          about_stat2_label: string;
          about_stat2_value: string;
          about_text: string;
          about_title: string;
          created_at: string;
          final_cta_button_link: string;
          final_cta_button_text: string;
          final_cta_text: string;
          final_cta_title: string;
          hero_image: string | null;
          hero_primary_button_link: string;
          hero_primary_button_text: string;
          hero_secondary_button_link: string;
          hero_secondary_button_text: string;
          hero_subtitle: string;
          hero_title: string;
          id: number;
          intro_image: string | null;
          intro_text: string;
          intro_title: string;
          process_subtitle: string;
          process_title: string;
          updated_at: string;
        };
        Insert: {
          about_image?: string | null;
          about_stat1_label?: string;
          about_stat1_value?: string;
          about_stat2_label?: string;
          about_stat2_value?: string;
          about_text?: string;
          about_title?: string;
          created_at?: string;
          final_cta_button_link?: string;
          final_cta_button_text?: string;
          final_cta_text?: string;
          final_cta_title?: string;
          hero_image?: string | null;
          hero_primary_button_link?: string;
          hero_primary_button_text?: string;
          hero_secondary_button_link?: string;
          hero_secondary_button_text?: string;
          hero_subtitle?: string;
          hero_title?: string;
          id?: number;
          intro_image?: string | null;
          intro_text?: string;
          intro_title?: string;
          process_subtitle?: string;
          process_title?: string;
          updated_at?: string;
        };
        Update: {
          about_image?: string | null;
          about_stat1_label?: string;
          about_stat1_value?: string;
          about_stat2_label?: string;
          about_stat2_value?: string;
          about_text?: string;
          about_title?: string;
          created_at?: string;
          final_cta_button_link?: string;
          final_cta_button_text?: string;
          final_cta_text?: string;
          final_cta_title?: string;
          hero_image?: string | null;
          hero_primary_button_link?: string;
          hero_primary_button_text?: string;
          hero_secondary_button_link?: string;
          hero_secondary_button_text?: string;
          hero_subtitle?: string;
          hero_title?: string;
          id?: number;
          intro_image?: string | null;
          intro_text?: string;
          intro_title?: string;
          process_subtitle?: string;
          process_title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      lead_rate_limit: {
        Row: {
          count: number;
          ip_hash: string;
          updated_at: string;
          window_start: string;
        };
        Insert: {
          count?: number;
          ip_hash: string;
          updated_at?: string;
          window_start?: string;
        };
        Update: {
          count?: number;
          ip_hash?: string;
          updated_at?: string;
          window_start?: string;
        };
        Relationships: [];
      };
      leads: {
        Row: {
          created_at: string;
          fbclid: string | null;
          file_path: string | null;
          gclid: string | null;
          id: number;
          location: string | null;
          message: string | null;
          name: string;
          page_url: string | null;
          phone: string;
          service_type: string | null;
          source: string | null;
          status: string;
          updated_at: string;
          utm_campaign: string | null;
          utm_content: string | null;
          utm_medium: string | null;
          utm_source: string | null;
          utm_term: string | null;
          webhook_status: string;
        };
        Insert: {
          created_at?: string;
          fbclid?: string | null;
          file_path?: string | null;
          gclid?: string | null;
          id?: number;
          location?: string | null;
          message?: string | null;
          name: string;
          page_url?: string | null;
          phone: string;
          service_type?: string | null;
          source?: string | null;
          status?: string;
          updated_at?: string;
          utm_campaign?: string | null;
          utm_content?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
          utm_term?: string | null;
          webhook_status?: string;
        };
        Update: {
          created_at?: string;
          fbclid?: string | null;
          file_path?: string | null;
          gclid?: string | null;
          id?: number;
          location?: string | null;
          message?: string | null;
          name?: string;
          page_url?: string | null;
          phone?: string;
          service_type?: string | null;
          source?: string | null;
          status?: string;
          updated_at?: string;
          utm_campaign?: string | null;
          utm_content?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
          utm_term?: string | null;
          webhook_status?: string;
        };
        Relationships: [];
      };
      locations: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          name: string;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      process_steps: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          sort_order: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          sort_order?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          sort_order?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      seo_pages: {
        Row: {
          canonical_url: string | null;
          created_at: string;
          id: string;
          og_description: string | null;
          og_image: string | null;
          og_title: string | null;
          page_key: string;
          seo_description: string | null;
          seo_title: string | null;
          updated_at: string;
        };
        Insert: {
          canonical_url?: string | null;
          created_at?: string;
          id?: string;
          og_description?: string | null;
          og_image?: string | null;
          og_title?: string | null;
          page_key: string;
          seo_description?: string | null;
          seo_title?: string | null;
          updated_at?: string;
        };
        Update: {
          canonical_url?: string | null;
          created_at?: string;
          id?: string;
          og_description?: string | null;
          og_image?: string | null;
          og_title?: string | null;
          page_key?: string;
          seo_description?: string | null;
          seo_title?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          created_at: string;
          featured_image: string | null;
          icon: string | null;
          id: string;
          is_active: boolean;
          long_description: string | null;
          seo_description: string | null;
          seo_title: string | null;
          short_description: string | null;
          slug: string;
          sort_order: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          featured_image?: string | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean;
          long_description?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          short_description?: string | null;
          slug: string;
          sort_order?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          featured_image?: string | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean;
          long_description?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          short_description?: string | null;
          slug?: string;
          sort_order?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          company_name: string;
          company_slogan: string;
          created_at: string;
          favicon: string | null;
          id: number;
          logo: string | null;
          primary_color: string | null;
          secondary_color: string | null;
          short_description: string;
          updated_at: string;
        };
        Insert: {
          company_name?: string;
          company_slogan?: string;
          created_at?: string;
          favicon?: string | null;
          id?: number;
          logo?: string | null;
          primary_color?: string | null;
          secondary_color?: string | null;
          short_description?: string;
          updated_at?: string;
        };
        Update: {
          company_name?: string;
          company_slogan?: string;
          created_at?: string;
          favicon?: string | null;
          id?: number;
          logo?: string | null;
          primary_color?: string | null;
          secondary_color?: string | null;
          short_description?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      webhook_logs: {
        Row: {
          created_at: string;
          error_message: string | null;
          id: number;
          lead_id: number | null;
          request_payload: Json | null;
          response_body: string | null;
          response_status: number | null;
          webhook_method: string | null;
          webhook_url: string | null;
        };
        Insert: {
          created_at?: string;
          error_message?: string | null;
          id?: number;
          lead_id?: number | null;
          request_payload?: Json | null;
          response_body?: string | null;
          response_status?: number | null;
          webhook_method?: string | null;
          webhook_url?: string | null;
        };
        Update: {
          created_at?: string;
          error_message?: string | null;
          id?: number;
          lead_id?: number | null;
          request_payload?: Json | null;
          response_body?: string | null;
          response_status?: number | null;
          webhook_method?: string | null;
          webhook_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "webhook_logs_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      webhook_settings: {
        Row: {
          created_at: string;
          id: number;
          updated_at: string;
          webhook_active: boolean;
          webhook_method: string;
          webhook_secret: string | null;
          webhook_url: string | null;
        };
        Insert: {
          created_at?: string;
          id?: number;
          updated_at?: string;
          webhook_active?: boolean;
          webhook_method?: string;
          webhook_secret?: string | null;
          webhook_url?: string | null;
        };
        Update: {
          created_at?: string;
          id?: number;
          updated_at?: string;
          webhook_active?: boolean;
          webhook_method?: string;
          webhook_secret?: string | null;
          webhook_url?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const;
