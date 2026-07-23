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
      store_settings: {
        Row: {
          id: string;
          store_id: string;
          favicon_url: string | null;
          cover_image_url: string | null;
          language: string;
          date_format: string;
          company_name: string | null;
          tax_number: string | null;
          business_address: string | null;
          country: string | null;
          city: string | null;
          postal_code: string | null;
          facebook_url: string | null;
          instagram_url: string | null;
          tiktok_url: string | null;
          youtube_url: string | null;
          whatsapp_url: string | null;
          meta_title: string | null;
          meta_description: string | null;
          default_social_image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          favicon_url?: string | null;
          cover_image_url?: string | null;
          language?: string;
          date_format?: string;
          company_name?: string | null;
          tax_number?: string | null;
          business_address?: string | null;
          country?: string | null;
          city?: string | null;
          postal_code?: string | null;
          facebook_url?: string | null;
          instagram_url?: string | null;
          tiktok_url?: string | null;
          youtube_url?: string | null;
          whatsapp_url?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          default_social_image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          favicon_url?: string | null;
          cover_image_url?: string | null;
          language?: string;
          date_format?: string;
          company_name?: string | null;
          tax_number?: string | null;
          business_address?: string | null;
          country?: string | null;
          city?: string | null;
          postal_code?: string | null;
          facebook_url?: string | null;
          instagram_url?: string | null;
          tiktok_url?: string | null;
          youtube_url?: string | null;
          whatsapp_url?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          default_social_image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_settings_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      store_themes: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          is_active: boolean;
          is_system: boolean;
          preset: string | null;
          config: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          is_active?: boolean;
          is_system?: boolean;
          preset?: string | null;
          config?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          is_active?: boolean;
          is_system?: boolean;
          preset?: string | null;
          config?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_themes_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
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
      store_seo: {
        Row: {
          id: string;
          store_id: string;
          canonical_domain: string | null;
          default_keywords: string[];
          brand_name: string | null;
          robots_txt: string | null;
          robots_rules: Json;
          sitemap_config: Json;
          structured_data: Json;
          search_console_verification_token: string | null;
          search_console_status: string;
          twitter_site: string | null;
          default_twitter_card: string;
          last_scan_at: string | null;
          scan_cache: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          canonical_domain?: string | null;
          default_keywords?: string[];
          brand_name?: string | null;
          robots_txt?: string | null;
          robots_rules?: Json;
          sitemap_config?: Json;
          structured_data?: Json;
          search_console_verification_token?: string | null;
          search_console_status?: string;
          twitter_site?: string | null;
          default_twitter_card?: string;
          last_scan_at?: string | null;
          scan_cache?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          canonical_domain?: string | null;
          default_keywords?: string[];
          brand_name?: string | null;
          robots_txt?: string | null;
          robots_rules?: Json;
          sitemap_config?: Json;
          structured_data?: Json;
          search_console_verification_token?: string | null;
          search_console_status?: string;
          twitter_site?: string | null;
          default_twitter_card?: string;
          last_scan_at?: string | null;
          scan_cache?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_seo_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      store_pages: {
        Row: {
          id: string;
          store_id: string;
          slug: string;
          title: string;
          body: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          slug: string;
          title: string;
          body?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          slug?: string;
          title?: string;
          body?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_pages_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      page_seo_entries: {
        Row: {
          id: string;
          store_id: string;
          page_type: string;
          entity_id: string | null;
          slug: string;
          title: string;
          seo_title: string | null;
          seo_description: string | null;
          keywords: string[];
          canonical_url: string | null;
          og_title: string | null;
          og_description: string | null;
          og_image_url: string | null;
          twitter_title: string | null;
          twitter_description: string | null;
          twitter_image_url: string | null;
          robots: string | null;
          status: string;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          page_type: string;
          entity_id?: string | null;
          slug: string;
          title: string;
          seo_title?: string | null;
          seo_description?: string | null;
          keywords?: string[];
          canonical_url?: string | null;
          og_title?: string | null;
          og_description?: string | null;
          og_image_url?: string | null;
          twitter_title?: string | null;
          twitter_description?: string | null;
          twitter_image_url?: string | null;
          robots?: string | null;
          status?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          page_type?: string;
          entity_id?: string | null;
          slug?: string;
          title?: string;
          seo_title?: string | null;
          seo_description?: string | null;
          keywords?: string[];
          canonical_url?: string | null;
          og_title?: string | null;
          og_description?: string | null;
          og_image_url?: string | null;
          twitter_title?: string | null;
          twitter_description?: string | null;
          twitter_image_url?: string | null;
          robots?: string | null;
          status?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "page_seo_entries_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      url_redirects: {
        Row: {
          id: string;
          store_id: string;
          from_path: string;
          to_path: string;
          status_code: number;
          is_active: boolean;
          hit_count: number;
          last_hit_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          from_path: string;
          to_path: string;
          status_code?: number;
          is_active?: boolean;
          hit_count?: number;
          last_hit_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          from_path?: string;
          to_path?: string;
          status_code?: number;
          is_active?: boolean;
          hit_count?: number;
          last_hit_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "url_redirects_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      url_redirect_history: {
        Row: {
          id: string;
          redirect_id: string;
          store_id: string;
          from_path: string;
          to_path: string;
          status_code: number;
          action: string;
          changed_at: string;
        };
        Insert: {
          id?: string;
          redirect_id: string;
          store_id: string;
          from_path: string;
          to_path: string;
          status_code: number;
          action: string;
          changed_at?: string;
        };
        Update: {
          id?: string;
          redirect_id?: string;
          store_id?: string;
          from_path?: string;
          to_path?: string;
          status_code?: number;
          action?: string;
          changed_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "url_redirect_history_redirect_id_fkey";
            columns: ["redirect_id"];
            isOneToOne: false;
            referencedRelation: "url_redirects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "url_redirect_history_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      seo_broken_links: {
        Row: {
          id: string;
          store_id: string;
          url: string;
          link_type: string;
          status_code: number | null;
          source_page: string | null;
          suggestion: string | null;
          is_resolved: boolean;
          scanned_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          url: string;
          link_type: string;
          status_code?: number | null;
          source_page?: string | null;
          suggestion?: string | null;
          is_resolved?: boolean;
          scanned_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          url?: string;
          link_type?: string;
          status_code?: number | null;
          source_page?: string | null;
          suggestion?: string | null;
          is_resolved?: boolean;
          scanned_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "seo_broken_links_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_pages: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          slug: string;
          status: Database["public"]["Enums"]["landing_page_status"];
          document: Json;
          seo: Json;
          view_count: number;
          scheduled_at: string | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          slug: string;
          status?: Database["public"]["Enums"]["landing_page_status"];
          document?: Json;
          seo?: Json;
          view_count?: number;
          scheduled_at?: string | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          slug?: string;
          status?: Database["public"]["Enums"]["landing_page_status"];
          document?: Json;
          seo?: Json;
          view_count?: number;
          scheduled_at?: string | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "landing_pages_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_page_revisions: {
        Row: {
          id: string;
          page_id: string;
          store_id: string;
          label: string;
          document: Json;
          seo: Json;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          page_id: string;
          store_id: string;
          label?: string;
          document: Json;
          seo?: Json;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          page_id?: string;
          store_id?: string;
          label?: string;
          document?: Json;
          seo?: Json;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "landing_page_revisions_page_id_fkey";
            columns: ["page_id"];
            isOneToOne: false;
            referencedRelation: "landing_pages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "landing_page_revisions_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_page_saved_sections: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          section: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          section: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          section?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "landing_page_saved_sections_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_page_global_components: {
        Row: {
          id: string;
          store_id: string;
          component_type: Database["public"]["Enums"]["landing_global_component_type"];
          enabled: boolean;
          config: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          component_type: Database["public"]["Enums"]["landing_global_component_type"];
          enabled?: boolean;
          config?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          component_type?: Database["public"]["Enums"]["landing_global_component_type"];
          enabled?: boolean;
          config?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "landing_page_global_components_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_page_media_folders: {
        Row: {
          id: string;
          store_id: string;
          parent_id: string | null;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          parent_id?: string | null;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          parent_id?: string | null;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "landing_page_media_folders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_page_media: {
        Row: {
          id: string;
          store_id: string;
          folder_id: string | null;
          name: string;
          storage_path: string;
          url: string;
          alt_text: string | null;
          mime_type: string;
          size_bytes: number;
          width: number | null;
          height: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          folder_id?: string | null;
          name: string;
          storage_path: string;
          url: string;
          alt_text?: string | null;
          mime_type: string;
          size_bytes?: number;
          width?: number | null;
          height?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          folder_id?: string | null;
          name?: string;
          storage_path?: string;
          url?: string;
          alt_text?: string | null;
          mime_type?: string;
          size_bytes?: number;
          width?: number | null;
          height?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "landing_page_media_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      store_integrations: {
        Row: {
          id: string;
          store_id: string;
          provider: Database["public"]["Enums"]["integration_provider"];
          status: Database["public"]["Enums"]["integration_connection_status"];
          health_status: Database["public"]["Enums"]["integration_health_status"];
          enabled: boolean;
          config: Json;
          version: string;
          last_sync_at: string | null;
          next_sync_at: string | null;
          auto_sync_enabled: boolean;
          auto_sync_interval_minutes: number;
          last_validated_at: string | null;
          validation_error: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          provider: Database["public"]["Enums"]["integration_provider"];
          status?: Database["public"]["Enums"]["integration_connection_status"];
          health_status?: Database["public"]["Enums"]["integration_health_status"];
          enabled?: boolean;
          config?: Json;
          version?: string;
          last_sync_at?: string | null;
          next_sync_at?: string | null;
          auto_sync_enabled?: boolean;
          auto_sync_interval_minutes?: number;
          last_validated_at?: string | null;
          validation_error?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          provider?: Database["public"]["Enums"]["integration_provider"];
          status?: Database["public"]["Enums"]["integration_connection_status"];
          health_status?: Database["public"]["Enums"]["integration_health_status"];
          enabled?: boolean;
          config?: Json;
          version?: string;
          last_sync_at?: string | null;
          next_sync_at?: string | null;
          auto_sync_enabled?: boolean;
          auto_sync_interval_minutes?: number;
          last_validated_at?: string | null;
          validation_error?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_integrations_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_secrets: {
        Row: {
          id: string;
          integration_id: string;
          secret_key: string;
          encrypted_value: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          integration_id: string;
          secret_key: string;
          encrypted_value: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          integration_id?: string;
          secret_key?: string;
          encrypted_value?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integration_secrets_integration_id_fkey";
            columns: ["integration_id"];
            isOneToOne: false;
            referencedRelation: "store_integrations";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_sync_runs: {
        Row: {
          id: string;
          store_id: string;
          integration_id: string;
          status: Database["public"]["Enums"]["integration_sync_status"];
          trigger_type: string;
          records_processed: number;
          error_message: string | null;
          started_at: string;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          integration_id: string;
          status?: Database["public"]["Enums"]["integration_sync_status"];
          trigger_type?: string;
          records_processed?: number;
          error_message?: string | null;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          integration_id?: string;
          status?: Database["public"]["Enums"]["integration_sync_status"];
          trigger_type?: string;
          records_processed?: number;
          error_message?: string | null;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integration_sync_runs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "integration_sync_runs_integration_id_fkey";
            columns: ["integration_id"];
            isOneToOne: false;
            referencedRelation: "store_integrations";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_logs: {
        Row: {
          id: string;
          store_id: string;
          integration_id: string | null;
          log_type: Database["public"]["Enums"]["integration_log_type"];
          level: Database["public"]["Enums"]["integration_log_level"];
          message: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          integration_id?: string | null;
          log_type: Database["public"]["Enums"]["integration_log_type"];
          level?: Database["public"]["Enums"]["integration_log_level"];
          message: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          integration_id?: string | null;
          log_type?: Database["public"]["Enums"]["integration_log_type"];
          level?: Database["public"]["Enums"]["integration_log_level"];
          message?: string;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integration_logs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "integration_logs_integration_id_fkey";
            columns: ["integration_id"];
            isOneToOne: false;
            referencedRelation: "store_integrations";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_webhooks: {
        Row: {
          id: string;
          store_id: string;
          direction: Database["public"]["Enums"]["webhook_direction"];
          name: string;
          url: string | null;
          endpoint_path: string | null;
          secret_hash: string;
          secret_encrypted: string;
          headers: Json;
          enabled: boolean;
          event_types: string[];
          last_triggered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          direction: Database["public"]["Enums"]["webhook_direction"];
          name: string;
          url?: string | null;
          endpoint_path?: string | null;
          secret_hash: string;
          secret_encrypted: string;
          headers?: Json;
          enabled?: boolean;
          event_types?: string[];
          last_triggered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          direction?: Database["public"]["Enums"]["webhook_direction"];
          name?: string;
          url?: string | null;
          endpoint_path?: string | null;
          secret_hash?: string;
          secret_encrypted?: string;
          headers?: Json;
          enabled?: boolean;
          event_types?: string[];
          last_triggered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integration_webhooks_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_webhook_deliveries: {
        Row: {
          id: string;
          webhook_id: string;
          store_id: string;
          status: Database["public"]["Enums"]["webhook_delivery_status"];
          request_payload: Json;
          response_status: number | null;
          response_body: string | null;
          error_message: string | null;
          attempt_count: number;
          max_attempts: number;
          next_retry_at: string | null;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          webhook_id: string;
          store_id: string;
          status?: Database["public"]["Enums"]["webhook_delivery_status"];
          request_payload?: Json;
          response_status?: number | null;
          response_body?: string | null;
          error_message?: string | null;
          attempt_count?: number;
          max_attempts?: number;
          next_retry_at?: string | null;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          webhook_id?: string;
          store_id?: string;
          status?: Database["public"]["Enums"]["webhook_delivery_status"];
          request_payload?: Json;
          response_status?: number | null;
          response_body?: string | null;
          error_message?: string | null;
          attempt_count?: number;
          max_attempts?: number;
          next_retry_at?: string | null;
          created_at?: string;
          completed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "integration_webhook_deliveries_webhook_id_fkey";
            columns: ["webhook_id"];
            isOneToOne: false;
            referencedRelation: "integration_webhooks";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "integration_webhook_deliveries_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_api_keys: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          key_prefix: string;
          key_hash: string;
          permissions: Json;
          expires_at: string | null;
          last_used_at: string | null;
          usage_count: number;
          revoked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          key_prefix: string;
          key_hash: string;
          permissions?: Json;
          expires_at?: string | null;
          last_used_at?: string | null;
          usage_count?: number;
          revoked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          key_prefix?: string;
          key_hash?: string;
          permissions?: Json;
          expires_at?: string | null;
          last_used_at?: string | null;
          usage_count?: number;
          revoked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integration_api_keys_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_generations: import("@/infrastructure/supabase/ai-table-types").aiTableTypes["ai_generations"];
      ai_usage_daily: import("@/infrastructure/supabase/ai-table-types").aiTableTypes["ai_usage_daily"];
      ai_content_documents: import("@/infrastructure/supabase/ai-table-types").aiTableTypes["ai_content_documents"];
      ai_image_assets: import("@/infrastructure/supabase/ai-table-types").aiTableTypes["ai_image_assets"];
      ai_conversations: import("@/infrastructure/supabase/ai-table-types").aiTableTypes["ai_conversations"];
      ai_messages: import("@/infrastructure/supabase/ai-table-types").aiTableTypes["ai_messages"];
      marketplace_developers: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["marketplace_developers"];
      marketplace_apps: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["marketplace_apps"];
      marketplace_app_versions: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["marketplace_app_versions"];
      marketplace_app_screenshots: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["marketplace_app_screenshots"];
      marketplace_app_permissions: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["marketplace_app_permissions"];
      marketplace_app_reviews: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["marketplace_app_reviews"];
      marketplace_app_favorites: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["marketplace_app_favorites"];
      store_installed_apps: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_installed_apps"];
      store_app_permissions_granted: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_permissions_granted"];
      store_app_secrets: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_secrets"];
      store_app_oauth_clients: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_oauth_clients"];
      store_app_oauth_tokens: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_oauth_tokens"];
      store_app_webhooks: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_webhooks"];
      store_app_webhook_deliveries: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_webhook_deliveries"];
      store_app_logs: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_logs"];
      store_app_usage_stats: import("@/infrastructure/supabase/marketplace-table-types").marketplaceTableTypes["store_app_usage_stats"];
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      is_store_owner: { Args: { p_store_id: string }; Returns: boolean };
      owns_product: { Args: { p_product_id: string }; Returns: boolean };
      is_marketplace_developer: { Args: { p_developer_id: string }; Returns: boolean };
      increment_landing_page_view: { Args: { p_page_id: string }; Returns: undefined };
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
      landing_page_status: "draft" | "published" | "scheduled" | "unpublished";
      landing_global_component_type:
        | "header"
        | "footer"
        | "announcement_bar"
        | "sticky_buy_button"
        | "floating_whatsapp";
      marketplace_app_category:
        | "marketing"
        | "sales"
        | "analytics"
        | "payments"
        | "shipping"
        | "inventory"
        | "crm"
        | "customer_support"
        | "ai"
        | "automation"
        | "accounting"
        | "design"
        | "seo"
        | "social_media"
        | "email"
        | "sms"
        | "whatsapp"
        | "productivity"
        | "developer_tools";
      marketplace_app_visibility: "draft" | "private" | "public";
      marketplace_app_pricing_type:
        | "free"
        | "paid"
        | "subscription"
        | "one_time"
        | "usage_based";
      marketplace_app_permission:
        | "read_products"
        | "write_products"
        | "read_orders"
        | "write_orders"
        | "read_customers"
        | "write_customers"
        | "read_inventory"
        | "write_inventory"
        | "read_pages"
        | "write_pages"
        | "read_analytics"
        | "write_marketing"
        | "manage_store"
        | "manage_apps";
      marketplace_install_status:
        | "installing"
        | "active"
        | "disabled"
        | "error"
        | "uninstalling";
      marketplace_app_health_status:
        | "healthy"
        | "degraded"
        | "unhealthy"
        | "unknown";
      marketplace_webhook_event:
        | "order_created"
        | "order_updated"
        | "order_paid"
        | "order_cancelled"
        | "product_created"
        | "product_updated"
        | "customer_created"
        | "inventory_updated"
        | "app_installed"
        | "app_uninstalled";
      marketplace_webhook_delivery_status:
        | "pending"
        | "success"
        | "failed"
        | "retrying";
      marketplace_review_status: "pending" | "approved" | "rejected";
      marketplace_app_log_type:
        | "install"
        | "uninstall"
        | "config"
        | "oauth"
        | "webhook"
        | "permission"
        | "error"
        | "audit";
      integration_provider:
        | "meta_pixel"
        | "meta_conversions_api"
        | "google_analytics_4"
        | "google_tag_manager"
        | "google_search_console"
        | "google_merchant_center"
        | "google_ads"
        | "microsoft_clarity"
        | "tiktok_pixel"
        | "tiktok_events_api"
        | "snapchat_pixel"
        | "google_sheets"
        | "email_smtp"
        | "email_resend"
        | "email_mailgun"
        | "email_sendgrid"
        | "email_ses"
        | "sms_twilio"
        | "whatsapp_cloud";
      integration_connection_status: "disconnected" | "connected" | "error" | "pending";
      integration_health_status: "healthy" | "degraded" | "unhealthy" | "unknown";
      integration_sync_status: "pending" | "running" | "completed" | "failed";
      integration_log_type: "connection" | "sync" | "error" | "api" | "webhook";
      integration_log_level: "info" | "warn" | "error";
      webhook_direction: "incoming" | "outgoing";
      webhook_delivery_status: "pending" | "success" | "failed" | "retrying";
    };
    CompositeTypes: Record<string, never>;
  };
};
