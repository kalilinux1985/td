// Generated from the Td_db schema (public). Regenerate after migrations change.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      comment_likes: {
        Row: { comment_id: string; created_at: string; user_id: string }
        Insert: { comment_id: string; created_at?: string; user_id: string }
        Update: { comment_id?: string; created_at?: string; user_id?: string }
        Relationships: [
          { foreignKeyName: "comment_likes_comment_id_fkey"; columns: ["comment_id"]; isOneToOne: false; referencedRelation: "comments"; referencedColumns: ["id"] },
          { foreignKeyName: "comment_likes_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      comments: {
        Row: { author_id: string; body: string; created_at: string; id: string; parent_id: string | null; post_id: string }
        Insert: { author_id: string; body: string; created_at?: string; id?: string; parent_id?: string | null; post_id: string }
        Update: { author_id?: string; body?: string; created_at?: string; id?: string; parent_id?: string | null; post_id?: string }
        Relationships: [
          { foreignKeyName: "comments_author_id_fkey"; columns: ["author_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "comments_parent_id_fkey"; columns: ["parent_id"]; isOneToOne: false; referencedRelation: "comments"; referencedColumns: ["id"] },
          { foreignKeyName: "comments_post_id_fkey"; columns: ["post_id"]; isOneToOne: false; referencedRelation: "posts"; referencedColumns: ["id"] },
        ]
      }
      conversation_members: {
        Row: { conversation_id: string; joined_at: string; last_read_at: string | null; muted: boolean; user_id: string }
        Insert: { conversation_id: string; joined_at?: string; last_read_at?: string | null; muted?: boolean; user_id: string }
        Update: { conversation_id?: string; joined_at?: string; last_read_at?: string | null; muted?: boolean; user_id?: string }
        Relationships: [
          { foreignKeyName: "conversation_members_conversation_id_fkey"; columns: ["conversation_id"]; isOneToOne: false; referencedRelation: "conversations"; referencedColumns: ["id"] },
          { foreignKeyName: "conversation_members_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      conversations: {
        Row: { created_at: string; created_by: string; id: string; title: string | null }
        Insert: { created_at?: string; created_by: string; id?: string; title?: string | null }
        Update: { created_at?: string; created_by?: string; id?: string; title?: string | null }
        Relationships: [
          { foreignKeyName: "conversations_created_by_fkey"; columns: ["created_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      messages: {
        Row: { body: string; conversation_id: string; created_at: string; id: string; sender_id: string }
        Insert: { body: string; conversation_id: string; created_at?: string; id?: string; sender_id: string }
        Update: { body?: string; conversation_id?: string; created_at?: string; id?: string; sender_id?: string }
        Relationships: [
          { foreignKeyName: "messages_conversation_id_fkey"; columns: ["conversation_id"]; isOneToOne: false; referencedRelation: "conversations"; referencedColumns: ["id"] },
          { foreignKeyName: "messages_sender_id_fkey"; columns: ["sender_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      post_likes: {
        Row: { created_at: string; post_id: string; user_id: string }
        Insert: { created_at?: string; post_id: string; user_id: string }
        Update: { created_at?: string; post_id?: string; user_id?: string }
        Relationships: [
          { foreignKeyName: "post_likes_post_id_fkey"; columns: ["post_id"]; isOneToOne: false; referencedRelation: "posts"; referencedColumns: ["id"] },
          { foreignKeyName: "post_likes_user_id_fkey"; columns: ["user_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      posts: {
        Row: { author_id: string; body: string; created_at: string; id: string; image_path: string | null; tags: string[]; title: string | null; updated_at: string }
        Insert: { author_id: string; body: string; created_at?: string; id?: string; image_path?: string | null; tags?: string[]; title?: string | null; updated_at?: string }
        Update: { author_id?: string; body?: string; created_at?: string; id?: string; image_path?: string | null; tags?: string[]; title?: string | null; updated_at?: string }
        Relationships: [
          { foreignKeyName: "posts_author_id_fkey"; columns: ["author_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
      profiles: {
        Row: { avatar_path: string | null; bio: string; birthday: string | null; cover_path: string | null; created_at: string; full_name: string; id: string; location: string; phone: string; title: string; updated_at: string; username: string }
        Insert: { avatar_path?: string | null; bio?: string; birthday?: string | null; cover_path?: string | null; created_at?: string; full_name?: string; id: string; location?: string; phone?: string; title?: string; updated_at?: string; username: string }
        Update: { avatar_path?: string | null; bio?: string; birthday?: string | null; cover_path?: string | null; created_at?: string; full_name?: string; id?: string; location?: string; phone?: string; title?: string; updated_at?: string; username?: string }
        Relationships: []
      }
      user_settings: {
        Row: { preferences: Json; updated_at: string; user_id: string }
        Insert: { preferences?: Json; updated_at?: string; user_id: string }
        Update: { preferences?: Json; updated_at?: string; user_id?: string }
        Relationships: [
          { foreignKeyName: "user_settings_user_id_fkey"; columns: ["user_id"]; isOneToOne: true; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

type DefaultSchema = Database["public"]
export type Tables<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Update"]
