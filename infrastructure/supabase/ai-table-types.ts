import type { Json } from "@/infrastructure/supabase/database.types";

type CommonGeneration = {
  id: string;
  store_id: string;
  user_id: string;
  feature: string;
  provider: string;
  model: string;
  status: string;
  request_payload: Json;
  response_metadata: Json;
  input_tokens: number;
  output_tokens: number;
  estimated_cost_usd: number;
  latency_ms: number;
  provider_request_id: string | null;
  error_code: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
};

export type aiTableTypes = {
  ai_generations: {
    Row: CommonGeneration;
    Insert: Omit<
      CommonGeneration,
      | "id"
      | "status"
      | "request_payload"
      | "response_metadata"
      | "input_tokens"
      | "output_tokens"
      | "estimated_cost_usd"
      | "latency_ms"
      | "provider_request_id"
      | "error_code"
      | "error_message"
      | "created_at"
      | "completed_at"
    > & {
      id?: string;
      status?: string;
      request_payload?: Json;
      response_metadata?: Json;
      input_tokens?: number;
      output_tokens?: number;
      estimated_cost_usd?: number;
      latency_ms?: number;
      provider_request_id?: string | null;
      error_code?: string | null;
      error_message?: string | null;
      created_at?: string;
      completed_at?: string | null;
    };
    Update: Partial<CommonGeneration>;
    Relationships: [];
  };
  ai_usage_daily: {
    Row: {
      store_id: string;
      usage_date: string;
      provider: string;
      feature: string;
      total_requests: number;
      successful_requests: number;
      failed_requests: number;
      input_tokens: number;
      output_tokens: number;
      estimated_cost_usd: number;
      total_latency_ms: number;
      completed_requests: number;
      updated_at: string;
    };
    Insert: {
      store_id: string;
      usage_date: string;
      provider: string;
      feature: string;
      total_requests?: number;
      successful_requests?: number;
      failed_requests?: number;
      input_tokens?: number;
      output_tokens?: number;
      estimated_cost_usd?: number;
      total_latency_ms?: number;
      completed_requests?: number;
      updated_at?: string;
    };
    Update: Partial<aiTableTypes["ai_usage_daily"]["Row"]>;
    Relationships: [];
  };
  ai_content_documents: {
    Row: {
      id: string;
      store_id: string;
      created_by: string;
      generation_id: string | null;
      title: string;
      content_type: string;
      language: string;
      tone: string;
      prompt: string;
      content: string;
      metadata: Json;
      created_at: string;
      updated_at: string;
    };
    Insert: {
      id?: string;
      store_id: string;
      created_by: string;
      generation_id?: string | null;
      title: string;
      content_type: string;
      language?: string;
      tone?: string;
      prompt?: string;
      content: string;
      metadata?: Json;
      created_at?: string;
      updated_at?: string;
    };
    Update: Partial<aiTableTypes["ai_content_documents"]["Row"]>;
    Relationships: [];
  };
  ai_image_assets: {
    Row: {
      id: string;
      store_id: string;
      created_by: string;
      generation_id: string | null;
      prompt: string;
      revised_prompt: string | null;
      storage_path: string;
      public_url: string;
      mime_type: string;
      width: number | null;
      height: number | null;
      metadata: Json;
      created_at: string;
    };
    Insert: {
      id?: string;
      store_id: string;
      created_by: string;
      generation_id?: string | null;
      prompt: string;
      revised_prompt?: string | null;
      storage_path: string;
      public_url: string;
      mime_type: string;
      width?: number | null;
      height?: number | null;
      metadata?: Json;
      created_at?: string;
    };
    Update: Partial<aiTableTypes["ai_image_assets"]["Row"]>;
    Relationships: [];
  };
  ai_conversations: {
    Row: {
      id: string;
      store_id: string;
      created_by: string;
      title: string;
      provider: string;
      model: string;
      system_prompt: string | null;
      metadata: Json;
      created_at: string;
      updated_at: string;
    };
    Insert: {
      id?: string;
      store_id: string;
      created_by: string;
      title?: string;
      provider: string;
      model: string;
      system_prompt?: string | null;
      metadata?: Json;
      created_at?: string;
      updated_at?: string;
    };
    Update: Partial<aiTableTypes["ai_conversations"]["Row"]>;
    Relationships: [];
  };
  ai_messages: {
    Row: {
      id: string;
      conversation_id: string;
      store_id: string;
      generation_id: string | null;
      role: string;
      content: string;
      metadata: Json;
      created_at: string;
    };
    Insert: {
      id?: string;
      conversation_id: string;
      store_id: string;
      generation_id?: string | null;
      role: string;
      content: string;
      metadata?: Json;
      created_at?: string;
    };
    Update: Partial<aiTableTypes["ai_messages"]["Row"]>;
    Relationships: [];
  };
};
