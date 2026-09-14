export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      members: {
        Row: {
          id: string;
          team_id: string;
          display_name: string;
          role: "admin" | "member";
          code_prefix: string;
          code_hash: string;
          avatar_url: string | null;
          is_active: boolean;
          last_login_at: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          display_name: string;
          role?: "admin" | "member";
          code_prefix: string;
          code_hash: string;
          avatar_url?: string | null;
          is_active?: boolean;
          last_login_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          display_name?: string;
          role?: "admin" | "member";
          code_prefix?: string;
          code_hash?: string;
          avatar_url?: string | null;
          is_active?: boolean;
          last_login_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "members_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "members_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "members";
            referencedColumns: ["id"];
          }
        ];
      };
      member_profiles: {
        Row: {
          member_id: string;
          headline: string | null;
          bio: string | null;
          skills: string[];
          avatar_url: string | null;
          socials: Json;
          is_public: boolean;
          sort_order: number;
        };
        Insert: {
          member_id: string;
          headline?: string | null;
          bio?: string | null;
          skills?: string[];
          avatar_url?: string | null;
          socials?: Json;
          is_public?: boolean;
          sort_order?: number;
        };
        Update: {
          member_id?: string;
          headline?: string | null;
          bio?: string | null;
          skills?: string[];
          avatar_url?: string | null;
          socials?: Json;
          is_public?: boolean;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "member_profiles_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: true;
            referencedRelation: "members";
            referencedColumns: ["id"];
          }
        ];
      };
      clients: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          company: string | null;
          contact_email: string | null;
          status: "lead" | "active" | "paused" | "won" | "lost" | "archived";
          accent_color: string;
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          company?: string | null;
          contact_email?: string | null;
          status?: "lead" | "active" | "paused" | "won" | "lost" | "archived";
          accent_color?: string;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          name?: string;
          company?: string | null;
          contact_email?: string | null;
          status?: "lead" | "active" | "paused" | "won" | "lost" | "archived";
          accent_color?: string;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "clients_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          }
        ];
      };
      client_messages: {
        Row: {
          id: string;
          client_id: string;
          member_id: string;
          kind: "text" | "image" | "file" | "link";
          body: string | null;
          attachment_path: string | null;
          attachment_name: string | null;
          attachment_mime: string | null;
          attachment_size: number | null;
          is_pinned: boolean;
          created_at: string;
          edited_at: string | null;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          client_id: string;
          member_id: string;
          kind?: "text" | "image" | "file" | "link";
          body?: string | null;
          attachment_path?: string | null;
          attachment_name?: string | null;
          attachment_mime?: string | null;
          attachment_size?: number | null;
          is_pinned?: boolean;
          created_at?: string;
          edited_at?: string | null;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          client_id?: string;
          member_id?: string;
          kind?: "text" | "image" | "file" | "link";
          body?: string | null;
          attachment_path?: string | null;
          attachment_name?: string | null;
          attachment_mime?: string | null;
          attachment_size?: number | null;
          is_pinned?: boolean;
          created_at?: string;
          edited_at?: string | null;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_messages_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_messages_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "members";
            referencedColumns: ["id"];
          }
        ];
      };
      projects: {
        Row: {
          id: string;
          team_id: string | null;
          slug: string;
          title: string;
          subtitle: string | null;
          summary: string | null;
          body_md: string | null;
          category: string | null;
          tags: string[];
          cover_url: string | null;
          accent: string;
          client_name: string | null;
          year: number | null;
          role: string | null;
          external_url: string | null;
          is_published: boolean;
          is_featured: boolean;
          sort_order: number;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id?: string | null;
          slug: string;
          title: string;
          subtitle?: string | null;
          summary?: string | null;
          body_md?: string | null;
          category?: string | null;
          tags?: string[];
          cover_url?: string | null;
          accent?: string;
          client_name?: string | null;
          year?: number | null;
          role?: string | null;
          external_url?: string | null;
          is_published?: boolean;
          is_featured?: boolean;
          sort_order?: number;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string | null;
          slug?: string;
          title?: string;
          subtitle?: string | null;
          summary?: string | null;
          body_md?: string | null;
          category?: string | null;
          tags?: string[];
          cover_url?: string | null;
          accent?: string;
          client_name?: string | null;
          year?: number | null;
          role?: string | null;
          external_url?: string | null;
          is_published?: boolean;
          is_featured?: boolean;
          sort_order?: number;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          }
        ];
      };
      project_media: {
        Row: {
          id: string;
          project_id: string;
          storage_path: string;
          public_url: string | null;
          alt_text: string | null;
          caption: string | null;
          kind: "image" | "video" | "embed";
          width: number | null;
          height: number | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          storage_path: string;
          public_url?: string | null;
          alt_text?: string | null;
          caption?: string | null;
          kind?: "image" | "video" | "embed";
          width?: number | null;
          height?: number | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          storage_path?: string;
          public_url?: string | null;
          alt_text?: string | null;
          caption?: string | null;
          kind?: "image" | "video" | "embed";
          width?: number | null;
          height?: number | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_media_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          }
        ];
      };
      site_content: {
        Row: {
          key: string;
          value: Json;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: Json;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          updated_by?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      inquiries: {
        Row: {
          id: string;
          name: string;
          email: string;
          company: string | null;
          budget: string | null;
          message: string;
          converted_client_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          company?: string | null;
          budget?: string | null;
          message: string;
          converted_client_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          company?: string | null;
          budget?: string | null;
          message?: string;
          converted_client_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inquiries_converted_client_id_fkey";
            columns: ["converted_client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          }
        ];
      };
      audit_log: {
        Row: {
          id: number;
          member_id: string | null;
          action: string;
          entity: string | null;
          entity_id: string | null;
          meta: Json;
          created_at: string;
        };
        Insert: {
          id?: number;
          member_id?: string | null;
          action: string;
          entity?: string | null;
          entity_id?: string | null;
          meta?: Json;
          created_at?: string;
        };
        Update: {
          id?: number;
          member_id?: string | null;
          action?: string;
          entity?: string | null;
          entity_id?: string | null;
          meta?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      login_attempts: {
        Row: {
          id: number;
          ip_hash: string;
          code_prefix: string | null;
          succeeded: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          ip_hash: string;
          code_prefix?: string | null;
          succeeded?: boolean;
          created_at?: string;
        };
        Update: {
          id?: number;
          ip_hash?: string;
          code_prefix?: string | null;
          succeeded?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      convert_inquiry: {
        Args: { p_inquiry_id: string; p_team_id: string; p_member_id: string };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
