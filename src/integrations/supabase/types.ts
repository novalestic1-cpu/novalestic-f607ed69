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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      guests: {
        Row: {
          cart: Json
          display_name: string
          first_seen: string
          guest_id: string
          last_seen: string
          phone: string
          wishlist: string[]
        }
        Insert: {
          cart?: Json
          display_name?: string
          first_seen?: string
          guest_id: string
          last_seen?: string
          phone?: string
          wishlist?: string[]
        }
        Update: {
          cart?: Json
          display_name?: string
          first_seen?: string
          guest_id?: string
          last_seen?: string
          phone?: string
          wishlist?: string[]
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          city: string
          created_at: string
          customer_name: string
          delivery_fee: number
          delivery_method: string
          id: string
          items: Json
          notes: string | null
          order_number: string
          phone: string
          status: string
          subtotal: number
          total: number | null
        }
        Insert: {
          address: string
          city: string
          created_at?: string
          customer_name: string
          delivery_fee?: number
          delivery_method: string
          id?: string
          items?: Json
          notes?: string | null
          order_number?: string
          phone: string
          status?: string
          subtotal?: number
          total?: number | null
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          customer_name?: string
          delivery_fee?: number
          delivery_method?: string
          id?: string
          items?: Json
          notes?: string | null
          order_number?: string
          phone?: string
          status?: string
          subtotal?: number
          total?: number | null
        }
        Relationships: []
      }
      product_events: {
        Row: {
          created_at: string
          event_type: string
          guest_id: string
          id: string
          product_id: string
        }
        Insert: {
          created_at?: string
          event_type: string
          guest_id: string
          id?: string
          product_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          guest_id?: string
          id?: string
          product_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          available_metals: string[]
          carat: string
          category: string
          clarity: string
          created_at: string
          cut: string
          description: string
          dimensions: string
          featured: boolean
          hallmark_badge: string
          id: string
          image_url: string
          in_stock: boolean
          metal: string
          origin: string
          price_pkr: number
          published: boolean
          short_desc: string
          sort_order: number
          tag: string
          title: string
          try_on_image_url: string
          updated_at: string
        }
        Insert: {
          available_metals?: string[]
          carat?: string
          category?: string
          clarity?: string
          created_at?: string
          cut?: string
          description?: string
          dimensions?: string
          featured?: boolean
          hallmark_badge?: string
          id?: string
          image_url?: string
          in_stock?: boolean
          metal?: string
          origin?: string
          price_pkr?: number
          published?: boolean
          short_desc?: string
          sort_order?: number
          tag?: string
          title?: string
          try_on_image_url?: string
          updated_at?: string
        }
        Update: {
          available_metals?: string[]
          carat?: string
          category?: string
          clarity?: string
          created_at?: string
          cut?: string
          description?: string
          dimensions?: string
          featured?: boolean
          hallmark_badge?: string
          id?: string
          image_url?: string
          in_stock?: boolean
          metal?: string
          origin?: string
          price_pkr?: number
          published?: boolean
          short_desc?: string
          sort_order?: number
          tag?: string
          title?: string
          try_on_image_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string
          announcement: string
          email: string
          id: number
          updated_at: string
          whatsapp_display: string
          whatsapp_number: string
        }
        Insert: {
          address?: string
          announcement?: string
          email?: string
          id?: number
          updated_at?: string
          whatsapp_display?: string
          whatsapp_number?: string
        }
        Update: {
          address?: string
          announcement?: string
          email?: string
          id?: number
          updated_at?: string
          whatsapp_display?: string
          whatsapp_number?: string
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
      [_ in never]: never
    }
    Functions: {
      guest_load: {
        Args: { _guest_id: string }
        Returns: {
          cart: Json
          display_name: string
          phone: string
          wishlist: string[]
        }[]
      }
      guest_save: {
        Args: {
          _cart: Json
          _guest_id: string
          _name: string
          _phone: string
          _wishlist: string[]
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
