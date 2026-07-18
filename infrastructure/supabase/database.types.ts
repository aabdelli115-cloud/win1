/**
 * Supabase database types — aligned with 20260718110000_initial_core_schema.sql
 *
 * Regenerate after schema changes:
 *   npx supabase gen types typescript --project-id <id> > infrastructure/supabase/database.types.ts
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          role: Database["public"]["Enums"]["user_role"];
          phone: string | null;
          locale: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          phone?: string | null;
          locale?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          phone?: string | null;
          locale?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      stores: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          description: string | null;
          logo_url: string | null;
          domain: string | null;
          theme: string;
          status: Database["public"]["Enums"]["store_status"];
          contact_email: string | null;
          contact_phone: string | null;
          wilaya: string | null;
          address: string | null;
          currency: string;
          timezone: string;
          category: string | null;
          personality: string | null;
          logo_preference: string | null;
          plan: string;
          onboarding_step: number;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          slug: string;
          description?: string | null;
          logo_url?: string | null;
          domain?: string | null;
          theme?: string;
          status?: Database["public"]["Enums"]["store_status"];
          contact_email?: string | null;
          contact_phone?: string | null;
          wilaya?: string | null;
          address?: string | null;
          currency?: string;
          timezone?: string;
          category?: string | null;
          personality?: string | null;
          logo_preference?: string | null;
          plan?: string;
          onboarding_step?: number;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          logo_url?: string | null;
          domain?: string | null;
          theme?: string;
          status?: Database["public"]["Enums"]["store_status"];
          contact_email?: string | null;
          contact_phone?: string | null;
          wilaya?: string | null;
          address?: string | null;
          currency?: string;
          timezone?: string;
          category?: string | null;
          personality?: string | null;
          logo_preference?: string | null;
          plan?: string;
          onboarding_step?: number;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stores_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          description: string | null;
          short_description: string | null;
          brand: string | null;
          category: string | null;
          tags: string[];
          cover_image_url: string | null;
          price_amount: number;
          compare_at_price_amount: number | null;
          cost_price_amount: number | null;
          sku: string | null;
          barcode: string | null;
          inventory_quantity: number;
          track_inventory: boolean;
          low_stock_threshold: number;
          status: Database["public"]["Enums"]["product_status"];
          seo_title: string | null;
          seo_description: string | null;
          published_at: string | null;
          images: Json;
          variants: Json;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          description?: string | null;
          short_description?: string | null;
          brand?: string | null;
          category?: string | null;
          tags?: string[];
          cover_image_url?: string | null;
          price_amount?: number;
          compare_at_price_amount?: number | null;
          cost_price_amount?: number | null;
          sku?: string | null;
          barcode?: string | null;
          inventory_quantity?: number;
          track_inventory?: boolean;
          low_stock_threshold?: number;
          status?: Database["public"]["Enums"]["product_status"];
          seo_title?: string | null;
          seo_description?: string | null;
          published_at?: string | null;
          images?: Json;
          variants?: Json;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          short_description?: string | null;
          brand?: string | null;
          category?: string | null;
          tags?: string[];
          cover_image_url?: string | null;
          price_amount?: number;
          compare_at_price_amount?: number | null;
          cost_price_amount?: number | null;
          sku?: string | null;
          barcode?: string | null;
          inventory_quantity?: number;
          track_inventory?: boolean;
          low_stock_threshold?: number;
          status?: Database["public"]["Enums"]["product_status"];
          seo_title?: string | null;
          seo_description?: string | null;
          published_at?: string | null;
          images?: Json;
          variants?: Json;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      product_types: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          description: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_types_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      vendors: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          email: string | null;
          phone: string | null;
          website_url: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          email?: string | null;
          phone?: string | null;
          website_url?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          email?: string | null;
          phone?: string | null;
          website_url?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vendors_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      brands: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          description: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          logo_url?: string | null;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          logo_url?: string | null;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "brands_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      collections: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          collection_type: Database["public"]["Enums"]["collection_type"];
          sort_order: number;
          rules: Json;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          collection_type?: Database["public"]["Enums"]["collection_type"];
          sort_order?: number;
          rules?: Json;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          collection_type?: Database["public"]["Enums"]["collection_type"];
          sort_order?: number;
          rules?: Json;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "collections_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      product_attributes: {
        Row: {
          id: string;
          store_id: string;
          product_type_id: string | null;
          name: string;
          slug: string;
          value_type: Database["public"]["Enums"]["product_attribute_value_type"];
          options: Json;
          sort_order: number;
          is_filterable: boolean;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          product_type_id?: string | null;
          name: string;
          slug: string;
          value_type?: Database["public"]["Enums"]["product_attribute_value_type"];
          options?: Json;
          sort_order?: number;
          is_filterable?: boolean;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          product_type_id?: string | null;
          name?: string;
          slug?: string;
          value_type?: Database["public"]["Enums"]["product_attribute_value_type"];
          options?: Json;
          sort_order?: number;
          is_filterable?: boolean;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_attributes_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_attributes_product_type_id_fkey";
            columns: ["product_type_id"];
            isOneToOne: false;
            referencedRelation: "product_types";
            referencedColumns: ["id"];
          },
        ];
      };
      product_collections: {
        Row: {
          product_id: string;
          collection_id: string;
          position: number;
          created_at: string;
        };
        Insert: {
          product_id: string;
          collection_id: string;
          position?: number;
          created_at?: string;
        };
        Update: {
          product_id?: string;
          collection_id?: string;
          position?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_collections_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_collections_collection_id_fkey";
            columns: ["collection_id"];
            isOneToOne: false;
            referencedRelation: "collections";
            referencedColumns: ["id"];
          },
        ];
      };
      product_attribute_values: {
        Row: {
          id: string;
          product_id: string;
          attribute_id: string;
          value_text: string | null;
          value_number: number | null;
          value_boolean: boolean | null;
          value_json: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          attribute_id: string;
          value_text?: string | null;
          value_number?: number | null;
          value_boolean?: boolean | null;
          value_json?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          attribute_id?: string;
          value_text?: string | null;
          value_number?: number | null;
          value_boolean?: boolean | null;
          value_json?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_attribute_values_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_attribute_values_attribute_id_fkey";
            columns: ["attribute_id"];
            isOneToOne: false;
            referencedRelation: "product_attributes";
            referencedColumns: ["id"];
          },
        ];
      };
      product_media: {
        Row: {
          id: string;
          store_id: string;
          product_id: string | null;
          variant_combination_id: string | null;
          media_type: Database["public"]["Enums"]["product_media_type"];
          url: string;
          storage_path: string | null;
          alt: string | null;
          position: number;
          width: number | null;
          height: number | null;
          is_cover: boolean;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          product_id?: string | null;
          variant_combination_id?: string | null;
          media_type?: Database["public"]["Enums"]["product_media_type"];
          url: string;
          storage_path?: string | null;
          alt?: string | null;
          position?: number;
          width?: number | null;
          height?: number | null;
          is_cover?: boolean;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          product_id?: string | null;
          variant_combination_id?: string | null;
          media_type?: Database["public"]["Enums"]["product_media_type"];
          url?: string;
          storage_path?: string | null;
          alt?: string | null;
          position?: number;
          width?: number | null;
          height?: number | null;
          is_cover?: boolean;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_media_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_media_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      inventory_locations: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          address: Json;
          is_default: boolean;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          address?: Json;
          is_default?: boolean;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          address?: Json;
          is_default?: boolean;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_locations_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      product_inventory_levels: {
        Row: {
          id: string;
          product_id: string;
          location_id: string;
          variant_combination_id: string | null;
          quantity: number;
          reserved_quantity: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          location_id: string;
          variant_combination_id?: string | null;
          quantity?: number;
          reserved_quantity?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          location_id?: string;
          variant_combination_id?: string | null;
          quantity?: number;
          reserved_quantity?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_inventory_levels_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_inventory_levels_location_id_fkey";
            columns: ["location_id"];
            isOneToOne: false;
            referencedRelation: "inventory_locations";
            referencedColumns: ["id"];
          },
        ];
      };
      product_cost_history: {
        Row: {
          id: string;
          product_id: string;
          cost_amount: number;
          currency: string;
          recorded_at: string;
          source: string;
          note: string | null;
          metadata: Json;
        };
        Insert: {
          id?: string;
          product_id: string;
          cost_amount: number;
          currency?: string;
          recorded_at?: string;
          source?: string;
          note?: string | null;
          metadata?: Json;
        };
        Update: {
          id?: string;
          product_id?: string;
          cost_amount?: number;
          currency?: string;
          recorded_at?: string;
          source?: string;
          note?: string | null;
          metadata?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "product_cost_history_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_seo: {
        Row: {
          product_id: string;
          title: string | null;
          description: string | null;
          og_title: string | null;
          og_description: string | null;
          og_image_url: string | null;
          canonical_url: string | null;
          robots: string | null;
          metadata: Json;
          updated_at: string;
        };
        Insert: {
          product_id: string;
          title?: string | null;
          description?: string | null;
          og_title?: string | null;
          og_description?: string | null;
          og_image_url?: string | null;
          canonical_url?: string | null;
          robots?: string | null;
          metadata?: Json;
          updated_at?: string;
        };
        Update: {
          product_id?: string;
          title?: string | null;
          description?: string | null;
          og_title?: string | null;
          og_description?: string | null;
          og_image_url?: string | null;
          canonical_url?: string | null;
          robots?: string | null;
          metadata?: Json;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_seo_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: true;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_ai_metadata: {
        Row: {
          id: string;
          product_id: string;
          field_key: string;
          model: string | null;
          prompt_hash: string | null;
          generated_at: string;
          confidence: number | null;
          metadata: Json;
        };
        Insert: {
          id?: string;
          product_id: string;
          field_key: string;
          model?: string | null;
          prompt_hash?: string | null;
          generated_at?: string;
          confidence?: number | null;
          metadata?: Json;
        };
        Update: {
          id?: string;
          product_id?: string;
          field_key?: string;
          model?: string | null;
          prompt_hash?: string | null;
          generated_at?: string;
          confidence?: number | null;
          metadata?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "product_ai_metadata_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      order_status_events: {
        Row: {
          id: string;
          order_id: string;
          store_id: string;
          status: Database["public"]["Enums"]["order_status"];
          changed_by: string | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          store_id: string;
          status: Database["public"]["Enums"]["order_status"];
          changed_by?: string | null;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          store_id?: string;
          status?: Database["public"]["Enums"]["order_status"];
          changed_by?: string | null;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_status_events_changed_by_fkey";
            columns: ["changed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_status_events_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_status_events_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          store_id: string;
          customer_id: string | null;
          order_number: string;
          status: Database["public"]["Enums"]["order_status"];
          payment_method: Database["public"]["Enums"]["payment_method"] | null;
          payment_status: Database["public"]["Enums"]["payment_status"];
          subtotal_amount: number;
          shipping_amount: number;
          discount_amount: number;
          total_amount: number;
          currency: string;
          customer_email: string | null;
          customer_phone: string | null;
          customer_name: string | null;
          shipping_address: Json;
          line_items: Json;
          delivery_company: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          customer_id?: string | null;
          order_number: string;
          status?: Database["public"]["Enums"]["order_status"];
          payment_method?: Database["public"]["Enums"]["payment_method"] | null;
          payment_status?: Database["public"]["Enums"]["payment_status"];
          subtotal_amount?: number;
          shipping_amount?: number;
          discount_amount?: number;
          total_amount?: number;
          currency?: string;
          customer_email?: string | null;
          customer_phone?: string | null;
          customer_name?: string | null;
          shipping_address?: Json;
          line_items?: Json;
          delivery_company?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          customer_id?: string | null;
          order_number?: string;
          status?: Database["public"]["Enums"]["order_status"];
          payment_method?: Database["public"]["Enums"]["payment_method"] | null;
          payment_status?: Database["public"]["Enums"]["payment_status"];
          subtotal_amount?: number;
          shipping_amount?: number;
          discount_amount?: number;
          total_amount?: number;
          currency?: string;
          customer_email?: string | null;
          customer_phone?: string | null;
          customer_name?: string | null;
          shipping_address?: Json;
          line_items?: Json;
          delivery_company?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      is_store_owner: { Args: { p_store_id: string }; Returns: boolean };
      owns_product: { Args: { p_product_id: string }; Returns: boolean };
    };
    Enums: {
      user_role: "admin" | "merchant" | "staff" | "customer";
      store_status: "draft" | "active" | "paused" | "suspended";
      product_status: "draft" | "active" | "archived";
      order_status:
        | "new"
        | "confirmed"
        | "preparing"
        | "shipped"
        | "delivered"
        | "cancelled"
        | "returned";
      payment_method: "cod" | "cib" | "edahabia" | "bank_transfer";
      payment_status: "pending" | "paid" | "failed" | "refunded";
      product_media_type: "image" | "video" | "image_360";
      product_attribute_value_type:
        | "text"
        | "number"
        | "boolean"
        | "select"
        | "multiselect";
      collection_type: "manual" | "smart";
    };
    CompositeTypes: Record<string, never>;
  };
};
