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
      booking_bills: {
        Row: {
          approved_by: string
          booking_id: string
          created_at: string
          id: string
          lines: Json
          status: string
          total_paise: number
          version: number
        }
        Insert: {
          approved_by: string
          booking_id: string
          created_at?: string
          id?: string
          lines: Json
          status?: string
          total_paise: number
          version: number
        }
        Update: {
          approved_by?: string
          booking_id?: string
          created_at?: string
          id?: string
          lines?: Json
          status?: string
          total_paise?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_bills_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_events: {
        Row: {
          actor: string | null
          booking_id: string
          created_at: string
          from_status: string | null
          id: string
          note: string | null
          to_status: string
        }
        Insert: {
          actor?: string | null
          booking_id: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          to_status: string
        }
        Update: {
          actor?: string | null
          booking_id?: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_replies: {
        Row: {
          booking_id: string
          created_at: string
          draft: string
          sent_at: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          booking_id: string
          created_at?: string
          draft: string
          sent_at?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          draft?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_replies_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          advance_required: boolean
          city: string
          created_at: string
          customer_name: string
          customer_phone: string
          customer_user_id: string | null
          destination: string | null
          driver_id: string | null
          duration_hours: number | null
          estimated_fare: number | null
          id: string
          notes: string | null
          payment_status: string
          pickup_address: string
          reference: string
          service_slug: string
          start_at: string
          status: string
          transmission: string
          trip_type: string | null
          updated_at: string
          vehicle_type: string | null
        }
        Insert: {
          advance_required?: boolean
          city: string
          created_at?: string
          customer_name: string
          customer_phone: string
          customer_user_id?: string | null
          destination?: string | null
          driver_id?: string | null
          duration_hours?: number | null
          estimated_fare?: number | null
          id?: string
          notes?: string | null
          payment_status?: string
          pickup_address: string
          reference: string
          service_slug: string
          start_at: string
          status?: string
          transmission?: string
          trip_type?: string | null
          updated_at?: string
          vehicle_type?: string | null
        }
        Update: {
          advance_required?: boolean
          city?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string
          customer_user_id?: string | null
          destination?: string | null
          driver_id?: string | null
          duration_hours?: number | null
          estimated_fare?: number | null
          id?: string
          notes?: string | null
          payment_status?: string
          pickup_address?: string
          reference?: string
          service_slug?: string
          start_at?: string
          status?: string
          transmission?: string
          trip_type?: string | null
          updated_at?: string
          vehicle_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      business_expenses: {
        Row: {
          amount_paise: number
          booking_id: string | null
          category: string
          city: string
          classification: string
          created_at: string
          created_by: string
          description: string
          evidence_reference: string
          expense_date: string
          id: string
          payment_state: string
          service_slug: string
        }
        Insert: {
          amount_paise: number
          booking_id?: string | null
          category: string
          city?: string
          classification: string
          created_at?: string
          created_by: string
          description: string
          evidence_reference: string
          expense_date: string
          id?: string
          payment_state?: string
          service_slug?: string
        }
        Update: {
          amount_paise?: number
          booking_id?: string | null
          category?: string
          city?: string
          classification?: string
          created_at?: string
          created_by?: string
          description?: string
          evidence_reference?: string
          expense_date?: string
          id?: string
          payment_state?: string
          service_slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_expenses_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string | null
          id: string
          message: string
          name: string
          phone: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          message: string
          name: string
          phone: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string
        }
        Relationships: []
      }
      driver_accounts: {
        Row: {
          created_at: string
          created_by: string
          driver_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by: string
          driver_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          driver_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "driver_accounts_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: true
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_applications: {
        Row: {
          availability: string | null
          city: string
          consent: boolean
          created_at: string
          email: string | null
          experience_years: number
          full_name: string
          id: string
          id_last4: string | null
          id_type: string | null
          licence_expiry: string | null
          licence_number: string
          phone: string
          police_verification: string
          preferred_areas: string | null
          reference: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          services: string[]
          status: string
          transmissions: string[]
        }
        Insert: {
          availability?: string | null
          city: string
          consent?: boolean
          created_at?: string
          email?: string | null
          experience_years: number
          full_name: string
          id?: string
          id_last4?: string | null
          id_type?: string | null
          licence_expiry?: string | null
          licence_number: string
          phone: string
          police_verification?: string
          preferred_areas?: string | null
          reference: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          services?: string[]
          status?: string
          transmissions?: string[]
        }
        Update: {
          availability?: string | null
          city?: string
          consent?: boolean
          created_at?: string
          email?: string | null
          experience_years?: number
          full_name?: string
          id?: string
          id_last4?: string | null
          id_type?: string | null
          licence_expiry?: string | null
          licence_number?: string
          phone?: string
          police_verification?: string
          preferred_areas?: string | null
          reference?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          services?: string[]
          status?: string
          transmissions?: string[]
        }
        Relationships: []
      }
      drivers: {
        Row: {
          active: boolean
          application_id: string | null
          approved_by: string | null
          city: string
          created_at: string
          full_name: string
          id: string
          phone: string
          transmissions: string[]
        }
        Insert: {
          active?: boolean
          application_id?: string | null
          approved_by?: string | null
          city: string
          created_at?: string
          full_name: string
          id?: string
          phone: string
          transmissions?: string[]
        }
        Update: {
          active?: boolean
          application_id?: string | null
          approved_by?: string | null
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
          transmissions?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "drivers_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "driver_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_reviews: {
        Row: {
          created_at: string
          created_by: string
          employee_id: string
          id: string
          lines: Json
          period_from: string
          period_to: string
          review_comments: string
          reviewer_id: string | null
          status: string
          title: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          created_at?: string
          created_by: string
          employee_id: string
          id?: string
          lines?: Json
          period_from: string
          period_to: string
          review_comments?: string
          reviewer_id?: string | null
          status?: string
          title: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          created_at?: string
          created_by?: string
          employee_id?: string
          id?: string
          lines?: Json
          period_from?: string
          period_to?: string
          review_comments?: string
          reviewer_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_reviews_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_tasks: {
        Row: {
          approved_by: string | null
          created_at: string
          created_by: string
          deadline: string
          department: string
          employee_id: string
          evidence: string
          id: string
          priority: string
          review_comments: string
          status: string
          title: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          approved_by?: string | null
          created_at?: string
          created_by: string
          deadline: string
          department?: string
          employee_id: string
          evidence?: string
          id?: string
          priority?: string
          review_comments?: string
          status?: string
          title: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          created_by?: string
          deadline?: string
          department?: string
          employee_id?: string
          evidence?: string
          id?: string
          priority?: string
          review_comments?: string
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_tasks_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          account_status: string
          business_owner: boolean
          created_at: string
          created_by: string | null
          department: string
          designation: string
          employee_code: string
          employment_status: string
          full_name: string
          id: string
          manager_id: string | null
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          account_status?: string
          business_owner?: boolean
          created_at?: string
          created_by?: string | null
          department?: string
          designation?: string
          employee_code: string
          employment_status?: string
          full_name: string
          id?: string
          manager_id?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          account_status?: string
          business_owner?: boolean
          created_at?: string
          created_by?: string | null
          department?: string
          designation?: string
          employee_code?: string
          employment_status?: string
          full_name?: string
          id?: string
          manager_id?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employees_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_actions: {
        Row: {
          assignee: string
          assumptions: string
          created_at: string
          created_by: string
          deadline: string | null
          department: string
          evidence: string
          id: string
          outcome: string
          priority: string
          reporting_from: string
          reporting_to: string
          status: string
          success_metric: string
          title: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          assignee?: string
          assumptions?: string
          created_at?: string
          created_by: string
          deadline?: string | null
          department?: string
          evidence: string
          id?: string
          outcome?: string
          priority?: string
          reporting_from: string
          reporting_to: string
          status?: string
          success_metric: string
          title: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          assignee?: string
          assumptions?: string
          created_at?: string
          created_by?: string
          deadline?: string | null
          department?: string
          evidence?: string
          id?: string
          outcome?: string
          priority?: string
          reporting_from?: string
          reporting_to?: string
          status?: string
          success_metric?: string
          title?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      erp_audit: {
        Row: {
          actor: string | null
          created_at: string
          entity: string
          entity_id: string
          id: string
          operation: string
          snapshot: Json
        }
        Insert: {
          actor?: string | null
          created_at?: string
          entity: string
          entity_id: string
          id?: string
          operation: string
          snapshot: Json
        }
        Update: {
          actor?: string | null
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
          operation?: string
          snapshot?: Json
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount_paise: number
          bill_id: string
          booking_id: string
          created_at: string
          currency: string
          id: string
          kind: string
          provider: string
          provider_reference: string
          settled_at: string | null
          settlement_reference: string | null
          status: string
          verified_at: string | null
        }
        Insert: {
          amount_paise: number
          bill_id: string
          booking_id: string
          created_at?: string
          currency?: string
          id?: string
          kind: string
          provider: string
          provider_reference: string
          settled_at?: string | null
          settlement_reference?: string | null
          status: string
          verified_at?: string | null
        }
        Update: {
          amount_paise?: number
          bill_id?: string
          booking_id?: string
          created_at?: string
          currency?: string
          id?: string
          kind?: string
          provider?: string
          provider_reference?: string
          settled_at?: string | null
          settlement_reference?: string | null
          status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "booking_bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_requests: {
        Row: {
          city: string
          company: string | null
          contact_name: string
          created_at: string
          details: string | null
          drivers_needed: number | null
          email: string | null
          id: string
          kind: string
          phone: string
          reference: string
          status: string
        }
        Insert: {
          city: string
          company?: string | null
          contact_name: string
          created_at?: string
          details?: string | null
          drivers_needed?: number | null
          email?: string | null
          id?: string
          kind: string
          phone: string
          reference: string
          status?: string
        }
        Update: {
          city?: string
          company?: string | null
          contact_name?: string
          created_at?: string
          details?: string | null
          drivers_needed?: number | null
          email?: string | null
          id?: string
          kind?: string
          phone?: string
          reference?: string
          status?: string
        }
        Relationships: []
      }
      razorpay_orders: {
        Row: {
          amount_paise: number
          bill_id: string
          booking_id: string
          created_at: string
          id: string
          provider_order_id: string | null
          purpose: string
          status: string
        }
        Insert: {
          amount_paise: number
          bill_id: string
          booking_id: string
          created_at?: string
          id?: string
          provider_order_id?: string | null
          purpose: string
          status?: string
        }
        Update: {
          amount_paise?: number
          bill_id?: string
          booking_id?: string
          created_at?: string
          id?: string
          provider_order_id?: string | null
          purpose?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "razorpay_orders_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "booking_bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "razorpay_orders_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      support_cases: {
        Row: {
          assignee: string
          booking_id: string | null
          created_at: string
          created_by: string
          customer_name: string
          customer_phone: string
          details: string
          id: string
          kind: string
          resolution: string
          status: string
          subject: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          assignee?: string
          booking_id?: string | null
          created_at?: string
          created_by: string
          customer_name: string
          customer_phone: string
          details: string
          id?: string
          kind: string
          resolution?: string
          status?: string
          subject: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          assignee?: string
          booking_id?: string | null
          created_at?: string
          created_by?: string
          customer_name?: string
          customer_phone?: string
          details?: string
          id?: string
          kind?: string
          resolution?: string
          status?: string
          subject?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_cases_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      tariffs: {
        Row: {
          active: boolean
          base_amount: number
          city: string
          extra_hour_amount: number | null
          id: string
          included_hours: number | null
          night_charge: number | null
          notes: string | null
          service_slug: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          active?: boolean
          base_amount: number
          city: string
          extra_hour_amount?: number | null
          id?: string
          included_hours?: number | null
          night_charge?: number | null
          notes?: string | null
          service_slug: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          base_amount?: number
          city?: string
          extra_hour_amount?: number | null
          id?: string
          included_hours?: number | null
          night_charge?: number | null
          notes?: string | null
          service_slug?: string
          updated_at?: string
          updated_by?: string | null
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
      active_employee_roles: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      approve_booking_bill: {
        Args: { p_actor: string; p_booking: string; p_lines: Json }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      record_razorpay_capture: {
        Args: { p_amount: number; p_order: string; p_payment: string }
        Returns: undefined
      }
      reserve_razorpay_order: {
        Args: { p_booking: string; p_purpose: string }
        Returns: string
      }
      update_booking_atomic: {
        Args: {
          p_actor: string
          p_driver: string
          p_expected_driver: string
          p_expected_status: string
          p_id: string
          p_note: string
          p_status: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "staff"
        | "ops"
        | "verification"
        | "support"
        | "finance"
        | "owner"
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
      app_role: [
        "admin",
        "staff",
        "ops",
        "verification",
        "support",
        "finance",
        "owner",
      ],
    },
  },
} as const
