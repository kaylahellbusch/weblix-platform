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
      website_content: {
        Row: { business_id: string; content: Json };
        Insert: { business_id: string; content: Json };
        Update: { business_id?: string; content?: Json };
        Relationships: [{
          foreignKeyName: "website_content_business_id_fkey";
          columns: ["business_id"];
          isOneToOne: true;
          referencedRelation: "businesses";
          referencedColumns: ["id"];
        }];
      };
      businesses: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          industry: string;
          phone: string | null;
          email: string | null;
          website: string | null;
          city: string | null;
          state: string | null;
          created_at: string;
          updated_at: string;
          subdomain: string | null;
          published: boolean;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          industry: string;
          phone?: string | null;
          email?: string | null;
          website?: string | null;
          city?: string | null;
          state?: string | null;
          created_at?: string;
          updated_at?: string;
          subdomain?: string | null;
          published?: boolean;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          industry?: string;
          phone?: string | null;
          email?: string | null;
          website?: string | null;
          city?: string | null;
          state?: string | null;
          created_at?: string;
          updated_at?: string;
          subdomain?: string | null;
          published?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "businesses_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_messages: {
        Row: { id: string; business_id: string; name: string; phone: string | null; email: string | null; message: string; is_read: boolean; is_overflow: boolean; created_at: string };
        Insert: { id?: string; business_id: string; name: string; phone?: string | null; email?: string | null; message: string; is_read?: boolean; is_overflow?: boolean; created_at?: string };
        Update: { id?: string; business_id?: string; name?: string; phone?: string | null; email?: string | null; message?: string; is_read?: boolean; is_overflow?: boolean; created_at?: string };
        Relationships: [{ foreignKeyName: "contact_messages_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "businesses"; referencedColumns: ["id"] }];
      };
    };
    Views: Record<string, never>;
    Functions: {
      read_public_website: {
        Args: { site_subdomain: string };
        Returns: { name: string; industry: string; phone: string | null; email: string | null; website: string | null; city: string | null; state: string | null; content: Json }[];
      };
      confirm_business_import: {
        Args: { request_key: string; file_digest: string; accepted_rows: Json; invalid_count: number; duplicate_count: number };
        Returns: number;
      };
      submit_contact_message: {
        Args: { site_subdomain: string; visitor_name: string; visitor_phone: string; visitor_email: string; visitor_message: string; honeypot?: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
