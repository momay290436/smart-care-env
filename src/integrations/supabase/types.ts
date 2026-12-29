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
      app_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      audit_5s: {
        Row: {
          auditor_id: string
          created_at: string
          department_id: string
          id: string
          notes: string | null
          photo_after: string | null
          photo_before: string | null
          score_json: NonNullable<Json>
          total_score: number
        }
        ComputedFields: never
        Insert: {
          auditor_id: string
          created_at?: string
          department_id: string
          id?: string
          notes?: string | null
          photo_after?: string | null
          photo_before?: string | null
          score_json?: NonNullable<Json>
          total_score?: number
        }
        Update: {
          auditor_id?: string
          created_at?: string
          department_id?: string
          id?: string
          notes?: string | null
          photo_after?: string | null
          photo_before?: string | null
          score_json?: NonNullable<Json>
          total_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "audit_5s_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_audit_5s_department"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      chemical_transactions: {
        Row: {
          chemical_id: string
          created_at: string
          id: string
          notes: string | null
          performed_by: string
          quantity: number
          transaction_type: string
        }
        ComputedFields: never
        Insert: {
          chemical_id: string
          created_at?: string
          id?: string
          notes?: string | null
          performed_by: string
          quantity: number
          transaction_type: string
        }
        Update: {
          chemical_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          performed_by?: string
          quantity?: number
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "chemical_transactions_chemical_id_fkey"
            columns: ["chemical_id"]
            isOneToOne: false
            referencedRelation: "chemicals"
            referencedColumns: ["id"]
          },
        ]
      }
      chemicals: {
        Row: {
          category: string
          created_at: string
          created_by: string
          current_stock: number
          department_id: string | null
          expiry_date: string | null
          first_aid_info: string
          ghs_pictograms: string[]
          id: string
          min_stock: number
          msds_url: string | null
          name_en: string
          name_th: string
          qr_code_data: string | null
          storage_building: string
          storage_floor: string
          storage_room: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by: string
          current_stock?: number
          department_id?: string | null
          expiry_date?: string | null
          first_aid_info?: string
          ghs_pictograms?: string[]
          id?: string
          min_stock?: number
          msds_url?: string | null
          name_en?: string
          name_th: string
          qr_code_data?: string | null
          storage_building?: string
          storage_floor?: string
          storage_room?: string
          unit?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          current_stock?: number
          department_id?: string | null
          expiry_date?: string | null
          first_aid_info?: string
          ghs_pictograms?: string[]
          id?: string
          min_stock?: number
          msds_url?: string | null
          name_en?: string
          name_th?: string
          qr_code_data?: string | null
          storage_building?: string
          storage_floor?: string
          storage_room?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chemicals_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      department_qr_points: {
        Row: {
          created_at: string
          department_id: string
          id: string
          point_name: string
          qr_code_data: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id: string
          id?: string
          point_name: string
          qr_code_data?: string | null
        }
        Update: {
          created_at?: string
          department_id?: string
          id?: string
          point_name?: string
          qr_code_data?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "department_qr_points_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      department_staff_count: {
        Row: {
          created_at: string
          department_id: string
          id: string
          total_staff: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id: string
          id?: string
          total_staff?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          department_id?: string
          id?: string
          total_staff?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "department_staff_count_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: true
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      duty_assignments: {
        Row: {
          created_at: string
          created_by: string | null
          duty_date: string
          id: string
          notes: string | null
          shift_type: string
          staff_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          duty_date: string
          id?: string
          notes?: string | null
          shift_type: string
          staff_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          duty_date?: string
          id?: string
          notes?: string | null
          shift_type?: string
          staff_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "duty_assignments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "duty_staff"
            referencedColumns: ["id"]
          },
        ]
      }
      duty_staff: {
        Row: {
          created_at: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          is_active?: boolean
          phone?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      electricity_logs: {
        Row: {
          created_at: string
          current_value: number
          current_water_value: number | null
          id: string
          meter_id: string | null
          previous_value: number | null
          previous_water_value: number | null
          recorded_by: string | null
          recorded_by_name: string | null
          units_used: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_value: number
          current_water_value?: number | null
          id?: string
          meter_id?: string | null
          previous_value?: number | null
          previous_water_value?: number | null
          recorded_by?: string | null
          recorded_by_name?: string | null
          units_used?: never
        }
        Update: {
          created_at?: string
          current_value?: number
          current_water_value?: number | null
          id?: string
          meter_id?: string | null
          previous_value?: number | null
          previous_water_value?: number | null
          recorded_by?: string | null
          recorded_by_name?: string | null
          units_used?: never
        }
        Relationships: [
          {
            foreignKeyName: "electricity_logs_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "electricity_meters"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_meters: {
        Row: {
          created_at: string
          id: string
          location_code: string
          meter_name: string
          notes: string | null
          qr_url: string | null
          residents: NonNullable<Json>
          serial_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          location_code: string
          meter_name: string
          notes?: string | null
          qr_url?: string | null
          residents?: NonNullable<Json>
          serial_number?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          location_code?: string
          meter_name?: string
          notes?: string | null
          qr_url?: string | null
          residents?: NonNullable<Json>
          serial_number?: string | null
        }
        Relationships: []
      }
      env_round_items: {
        Row: {
          category: string
          created_at: string
          id: string
          item_name: string
          notes: string | null
          photo_url: string | null
          result: string
          round_id: string
          severity: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          item_name: string
          notes?: string | null
          photo_url?: string | null
          result?: string
          round_id: string
          severity?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          item_name?: string
          notes?: string | null
          photo_url?: string | null
          result?: string
          round_id?: string
          severity?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "env_round_items_round_id_fkey"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "env_rounds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_env_round_items_round"
            columns: ["round_id"]
            isOneToOne: false
            referencedRelation: "env_rounds"
            referencedColumns: ["id"]
          },
        ]
      }
      env_rounds: {
        Row: {
          completed_at: string | null
          created_at: string
          department_id: string | null
          id: string
          inspector_id: string
          inspector_name: string
          notes: string | null
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          inspector_id: string
          inspector_name?: string
          notes?: string | null
          started_at?: string
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          inspector_id?: string
          inspector_name?: string
          notes?: string | null
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "env_rounds_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_env_rounds_department"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment: {
        Row: {
          category_id: string | null
          code: string
          created_at: string
          department_id: string | null
          id: string
          name: string
          qr_code_url: string | null
          qr_image_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          code: string
          created_at?: string
          department_id?: string | null
          id?: string
          name: string
          qr_code_url?: string | null
          qr_image_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          code?: string
          created_at?: string
          department_id?: string | null
          id?: string
          name?: string
          qr_code_url?: string | null
          qr_image_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipment_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "equipment_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment_categories: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      evacuation_beds: {
        Row: {
          bed_number: string
          created_at: string
          has_patient: boolean
          id: string
          is_safe: boolean
          patient_name: string | null
          priority: number
          safe_at: string | null
          updated_at: string
          ward: string
        }
        ComputedFields: never
        Insert: {
          bed_number: string
          created_at?: string
          has_patient?: boolean
          id?: string
          is_safe?: boolean
          patient_name?: string | null
          priority?: number
          safe_at?: string | null
          updated_at?: string
          ward?: string
        }
        Update: {
          bed_number?: string
          created_at?: string
          has_patient?: boolean
          id?: string
          is_safe?: boolean
          patient_name?: string | null
          priority?: number
          safe_at?: string | null
          updated_at?: string
          ward?: string
        }
        Relationships: []
      }
      evacuation_events: {
        Row: {
          building: string
          created_at: string
          floor: string | null
          id: string
          notes: string | null
          patients_safe: number
          patients_total: number
          reported_by: string
          resolved_at: string | null
          staff_safe: number
          staff_total: number
          status: string
          visitors_safe: number
        }
        ComputedFields: never
        Insert: {
          building: string
          created_at?: string
          floor?: string | null
          id?: string
          notes?: string | null
          patients_safe?: number
          patients_total?: number
          reported_by: string
          resolved_at?: string | null
          staff_safe?: number
          staff_total?: number
          status?: string
          visitors_safe?: number
        }
        Update: {
          building?: string
          created_at?: string
          floor?: string | null
          id?: string
          notes?: string | null
          patients_safe?: number
          patients_total?: number
          reported_by?: string
          resolved_at?: string | null
          staff_safe?: number
          staff_total?: number
          status?: string
          visitors_safe?: number
        }
        Relationships: []
      }
      fire_equipment_positions: {
        Row: {
          building: string | null
          created_at: string
          equipment_type: string
          floor: string | null
          id: string
          label: string
          status: string
          sub_type: string | null
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          building?: string | null
          created_at?: string
          equipment_type?: string
          floor?: string | null
          id?: string
          label: string
          status?: string
          sub_type?: string | null
          x?: number
          y?: number
        }
        Update: {
          building?: string | null
          created_at?: string
          equipment_type?: string
          floor?: string | null
          id?: string
          label?: string
          status?: string
          sub_type?: string | null
          x?: number
          y?: number
        }
        Relationships: []
      }
      fire_extinguisher_checks: {
        Row: {
          checked_at: string
          checked_by: string
          condition_ok: boolean
          department_id: string | null
          id: string
          inspection_details: Json | null
          inspector_name: string | null
          location: string
          notes: string | null
          pressure_ok: boolean
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          checked_by: string
          condition_ok?: boolean
          department_id?: string | null
          id?: string
          inspection_details?: Json | null
          inspector_name?: string | null
          location: string
          notes?: string | null
          pressure_ok?: boolean
        }
        Update: {
          checked_at?: string
          checked_by?: string
          condition_ok?: boolean
          department_id?: string | null
          id?: string
          inspection_details?: Json | null
          inspector_name?: string | null
          location?: string
          notes?: string | null
          pressure_ok?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "fire_extinguisher_checks_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_fire_checks_department"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      fire_extinguisher_locations: {
        Row: {
          building: string | null
          color: string | null
          created_at: string
          detail: string | null
          extinguisher_type: string | null
          floor: string | null
          fuel_type: string | null
          id: string
          manufacture_year: string | null
          name: string
          qr_code_data: string | null
          size: string | null
        }
        ComputedFields: never
        Insert: {
          building?: string | null
          color?: string | null
          created_at?: string
          detail?: string | null
          extinguisher_type?: string | null
          floor?: string | null
          fuel_type?: string | null
          id?: string
          manufacture_year?: string | null
          name: string
          qr_code_data?: string | null
          size?: string | null
        }
        Update: {
          building?: string | null
          color?: string | null
          created_at?: string
          detail?: string | null
          extinguisher_type?: string | null
          floor?: string | null
          fuel_type?: string | null
          id?: string
          manufacture_year?: string | null
          name?: string
          qr_code_data?: string | null
          size?: string | null
        }
        Relationships: []
      }
      generator_checks: {
        Row: {
          ats_status: string | null
          battery_terminal: string | null
          battery_voltage: number | null
          check_date: string
          coolant_level: string | null
          coolant_temp: number | null
          created_at: string
          current_l1: number | null
          current_l2: number | null
          current_l3: number | null
          frequency_hz: number | null
          fuel_level: string | null
          hour_meter: number | null
          id: string
          leak_status: string | null
          machine_code: string
          noload_result: string | null
          notes: string | null
          oil_level: string | null
          oil_pressure: number | null
          onload_ats: string | null
          overall_status: string
          recorder_id: string | null
          recorder_name: string
          room_cleanliness: string | null
          rpm: number | null
          test_duration_min: number | null
          test_start_time: string | null
          test_stop_time: string | null
          updated_at: string
          voltage_l1: number | null
          voltage_l2: number | null
          voltage_l3: number | null
        }
        ComputedFields: never
        Insert: {
          ats_status?: string | null
          battery_terminal?: string | null
          battery_voltage?: number | null
          check_date?: string
          coolant_level?: string | null
          coolant_temp?: number | null
          created_at?: string
          current_l1?: number | null
          current_l2?: number | null
          current_l3?: number | null
          frequency_hz?: number | null
          fuel_level?: string | null
          hour_meter?: number | null
          id?: string
          leak_status?: string | null
          machine_code?: string
          noload_result?: string | null
          notes?: string | null
          oil_level?: string | null
          oil_pressure?: number | null
          onload_ats?: string | null
          overall_status?: string
          recorder_id?: string | null
          recorder_name?: string
          room_cleanliness?: string | null
          rpm?: number | null
          test_duration_min?: number | null
          test_start_time?: string | null
          test_stop_time?: string | null
          updated_at?: string
          voltage_l1?: number | null
          voltage_l2?: number | null
          voltage_l3?: number | null
        }
        Update: {
          ats_status?: string | null
          battery_terminal?: string | null
          battery_voltage?: number | null
          check_date?: string
          coolant_level?: string | null
          coolant_temp?: number | null
          created_at?: string
          current_l1?: number | null
          current_l2?: number | null
          current_l3?: number | null
          frequency_hz?: number | null
          fuel_level?: string | null
          hour_meter?: number | null
          id?: string
          leak_status?: string | null
          machine_code?: string
          noload_result?: string | null
          notes?: string | null
          oil_level?: string | null
          oil_pressure?: number | null
          onload_ats?: string | null
          overall_status?: string
          recorder_id?: string | null
          recorder_name?: string
          room_cleanliness?: string | null
          rpm?: number | null
          test_duration_min?: number | null
          test_start_time?: string | null
          test_stop_time?: string | null
          updated_at?: string
          voltage_l1?: number | null
          voltage_l2?: number | null
          voltage_l3?: number | null
        }
        Relationships: []
      }
      generator_machines: {
        Row: {
          code: string
          created_at: string
          id: string
          location: string | null
          name: string
          qr_code_data: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          location?: string | null
          name: string
          qr_code_data?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          location?: string | null
          name?: string
          qr_code_data?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      infectious_waste_records: {
        Row: {
          collection_date: string
          created_at: string
          delivered_by: string | null
          health_center_name: string
          id: string
          non_sharp_waste_kg: number | null
          notes: string | null
          recorded_by: string | null
          sharp_waste_kg: number | null
          transfer_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collection_date: string
          created_at?: string
          delivered_by?: string | null
          health_center_name: string
          id?: string
          non_sharp_waste_kg?: number | null
          notes?: string | null
          recorded_by?: string | null
          sharp_waste_kg?: number | null
          transfer_date?: string | null
          updated_at?: string
        }
        Update: {
          collection_date?: string
          created_at?: string
          delivered_by?: string | null
          health_center_name?: string
          id?: string
          non_sharp_waste_kg?: number | null
          notes?: string | null
          recorded_by?: string | null
          sharp_waste_kg?: number | null
          transfer_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      issue_areas: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      issues: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string | null
          department_name: string | null
          description: string | null
          id: string
          occurred_at: string | null
          photo_url: string | null
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          source_id: string | null
          source_module: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          department_name?: string | null
          description?: string | null
          id?: string
          occurred_at?: string | null
          photo_url?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          source_id?: string | null
          source_module?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          department_name?: string | null
          description?: string | null
          id?: string
          occurred_at?: string | null
          photo_url?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          source_id?: string | null
          source_module?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      maintenance_tickets: {
        Row: {
          created_at: string
          created_by: string
          department_id: string
          description: string | null
          id: string
          photo_url: string | null
          priority: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          department_id: string
          description?: string | null
          id?: string
          photo_url?: string | null
          priority?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          department_id?: string
          description?: string | null
          id?: string
          photo_url?: string | null
          priority?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_tickets_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_records: {
        Row: {
          created_at: string
          electricity_before: number | null
          electricity_latest: number | null
          id: string
          location_name: string | null
          notes: string | null
          recorded_date: string
          water_before: number | null
          water_latest: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          electricity_before?: number | null
          electricity_latest?: number | null
          id?: string
          location_name?: string | null
          notes?: string | null
          recorded_date?: string
          water_before?: number | null
          water_latest?: number | null
        }
        Update: {
          created_at?: string
          electricity_before?: number | null
          electricity_latest?: number | null
          id?: string
          location_name?: string | null
          notes?: string | null
          recorded_date?: string
          water_before?: number | null
          water_latest?: number | null
        }
        Relationships: []
      }
      notification_recipients: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          line_user_id: string
          topics: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          is_active?: boolean
          line_user_id: string
          topics?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          line_user_id?: string
          topics?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      page_permissions: {
        Row: {
          created_at: string
          id: string
          page_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          page_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          page_key?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          auth_id: string
          created_at: string
          department_id: string | null
          full_name: string
          id: string
          simplified_mode: boolean
        }
        ComputedFields: never
        Insert: {
          auth_id: string
          created_at?: string
          department_id?: string | null
          full_name?: string
          id?: string
          simplified_mode?: boolean
        }
        Update: {
          auth_id?: string
          created_at?: string
          department_id?: string | null
          full_name?: string
          id?: string
          simplified_mode?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profiles_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      pump_machines: {
        Row: {
          created_at: string
          id: string
          machine_type: string
          name: string
          qr_code_data: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          machine_type?: string
          name: string
          qr_code_data?: string | null
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          machine_type?: string
          name?: string
          qr_code_data?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      pump_meter_logs: {
        Row: {
          created_at: string
          hours_used: number | null
          id: string
          machine_id: string
          meter_reading: number
          notes: string | null
          previous_reading: number | null
          record_date: string
          record_time: string
          recorder_id: string | null
          recorder_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hours_used?: number | null
          id?: string
          machine_id: string
          meter_reading: number
          notes?: string | null
          previous_reading?: number | null
          record_date?: string
          record_time?: string
          recorder_id?: string | null
          recorder_name?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hours_used?: number | null
          id?: string
          machine_id?: string
          meter_reading?: number
          notes?: string | null
          previous_reading?: number | null
          record_date?: string
          record_time?: string
          recorder_id?: string | null
          recorder_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pump_meter_logs_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "pump_machines"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_tickets: {
        Row: {
          accepted_at: string | null
          assigned_technician_id: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          description: string
          equipment_id: string
          id: string
          notes: string | null
          photo_url: string | null
          priority: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          assigned_technician_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          description: string
          equipment_id: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          priority?: string
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          assigned_technician_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string
          equipment_id?: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          priority?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_tickets_assigned_technician_id_fkey"
            columns: ["assigned_technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repair_tickets_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_events: {
        Row: {
          color: string | null
          created_at: string
          created_by: string
          department_id: string | null
          end_date: string | null
          event_type: string
          id: string
          notes: string | null
          start_date: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by: string
          department_id?: string | null
          end_date?: string | null
          event_type?: string
          id?: string
          notes?: string | null
          start_date: string
          title: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string
          department_id?: string | null
          end_date?: string | null
          event_type?: string
          id?: string
          notes?: string | null
          start_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedule_events_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      sewage_trash_logs: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          items: string[]
          notes: string | null
          other_item: string | null
          record_date: string
          record_time: string
          recorder_name: string | null
          round: string
          updated_at: string
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          items?: string[]
          notes?: string | null
          other_item?: string | null
          record_date?: string
          record_time?: string
          recorder_name?: string | null
          round?: string
          updated_at?: string
          weight_kg?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          items?: string[]
          notes?: string | null
          other_item?: string | null
          record_date?: string
          record_time?: string
          recorder_name?: string | null
          round?: string
          updated_at?: string
          weight_kg?: number
        }
        Relationships: []
      }
      sewage_trash_options: {
        Row: {
          created_at: string
          id: string
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      technicians: {
        Row: {
          category_id: string | null
          created_at: string
          id: string
          line_user_id: string | null
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          id?: string
          line_user_id?: string | null
          name: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          id?: string
          line_user_id?: string | null
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "technicians_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "equipment_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waste_collection_logs: {
        Row: {
          check_in_time: string
          collection_point: string
          created_at: string
          driver_name: string
          id: string
          notes: string | null
          recorded_by: string
          status: string
        }
        ComputedFields: never
        Insert: {
          check_in_time?: string
          collection_point: string
          created_at?: string
          driver_name: string
          id?: string
          notes?: string | null
          recorded_by: string
          status?: string
        }
        Update: {
          check_in_time?: string
          collection_point?: string
          created_at?: string
          driver_name?: string
          id?: string
          notes?: string | null
          recorded_by?: string
          status?: string
        }
        Relationships: []
      }
      waste_disposal_prices: {
        Row: {
          id: string
          price_per_kg: number | null
          waste_type_name: string
        }
        ComputedFields: never
        Insert: {
          id: string
          price_per_kg?: number | null
          waste_type_name: string
        }
        Update: {
          id?: string
          price_per_kg?: number | null
          waste_type_name?: string
        }
        Relationships: []
      }
      waste_disposal_records: {
        Row: {
          certificate_url: string | null
          created_at: string
          disposal_company: string | null
          disposal_date: string
          id: string
          notes: string | null
          photo_url: string | null
          recorded_by: string
          waste_type: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          certificate_url?: string | null
          created_at?: string
          disposal_company?: string | null
          disposal_date?: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          recorded_by: string
          waste_type: string
          weight?: number
        }
        Update: {
          certificate_url?: string | null
          created_at?: string
          disposal_company?: string | null
          disposal_date?: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          recorded_by?: string
          waste_type?: string
          weight?: number
        }
        Relationships: []
      }
      waste_logs: {
        Row: {
          created_at: string
          department_id: string | null
          id: string
          recorded_by: string
          recorded_by_name: string | null
          waste_type: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id?: string | null
          id?: string
          recorded_by: string
          recorded_by_name?: string | null
          waste_type: string
          weight?: number
        }
        Update: {
          created_at?: string
          department_id?: string | null
          id?: string
          recorded_by?: string
          recorded_by_name?: string | null
          waste_type?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "waste_logs_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      waste_ppe_checks: {
        Row: {
          boots: boolean
          check_date: string
          checked_by: string
          created_at: string
          gloves: boolean
          gown: boolean
          id: string
          mask: boolean
          notes: string | null
          worker_name: string
        }
        ComputedFields: never
        Insert: {
          boots?: boolean
          check_date?: string
          checked_by: string
          created_at?: string
          gloves?: boolean
          gown?: boolean
          id?: string
          mask?: boolean
          notes?: string | null
          worker_name: string
        }
        Update: {
          boots?: boolean
          check_date?: string
          checked_by?: string
          created_at?: string
          gloves?: boolean
          gown?: boolean
          id?: string
          mask?: boolean
          notes?: string | null
          worker_name?: string
        }
        Relationships: []
      }
      waste_room_temps: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          recorded_at: string
          recorded_by: string
          recorder_name: string
          room_name: string
          status: string
          temperature: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          recorded_by: string
          recorder_name?: string
          room_name?: string
          status?: string
          temperature: number
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          recorded_by?: string
          recorder_name?: string
          room_name?: string
          status?: string
          temperature?: number
        }
        Relationships: []
      }
      wastewater_inspection_logs: {
        Row: {
          aerator_status: string | null
          bod_value: number | null
          check_date: string
          check_time: string | null
          chlorine_residual: number | null
          created_at: string
          do_value: number | null
          electricity_meter: string | null
          id: string
          inlet_meter: number | null
          notes: string | null
          outlet_meter: number | null
          ph_value: number | null
          recorded_by: string | null
          recorder_name: string | null
          sediment_volume: string | null
          sedimentation_char: string | null
          sludge_pump_status: string | null
          treated_water_color: string | null
          treated_water_color_custom: string | null
          treatment_odor: boolean | null
          updated_at: string
          wastewater_volume: number | null
          water_appearance: string | null
          water_appearance_options: string[] | null
        }
        ComputedFields: never
        Insert: {
          aerator_status?: string | null
          bod_value?: number | null
          check_date?: string
          check_time?: string | null
          chlorine_residual?: number | null
          created_at?: string
          do_value?: number | null
          electricity_meter?: string | null
          id?: string
          inlet_meter?: number | null
          notes?: string | null
          outlet_meter?: number | null
          ph_value?: number | null
          recorded_by?: string | null
          recorder_name?: string | null
          sediment_volume?: string | null
          sedimentation_char?: string | null
          sludge_pump_status?: string | null
          treated_water_color?: string | null
          treated_water_color_custom?: string | null
          treatment_odor?: boolean | null
          updated_at?: string
          wastewater_volume?: number | null
          water_appearance?: string | null
          water_appearance_options?: string[] | null
        }
        Update: {
          aerator_status?: string | null
          bod_value?: number | null
          check_date?: string
          check_time?: string | null
          chlorine_residual?: number | null
          created_at?: string
          do_value?: number | null
          electricity_meter?: string | null
          id?: string
          inlet_meter?: number | null
          notes?: string | null
          outlet_meter?: number | null
          ph_value?: number | null
          recorded_by?: string | null
          recorder_name?: string | null
          sediment_volume?: string | null
          sedimentation_char?: string | null
          sludge_pump_status?: string | null
          treated_water_color?: string | null
          treated_water_color_custom?: string | null
          treatment_odor?: boolean | null
          updated_at?: string
          wastewater_volume?: number | null
          water_appearance?: string | null
          water_appearance_options?: string[] | null
        }
        Relationships: []
      }
      wastewater_statistics_logs: {
        Row: {
          aerator_status: string | null
          chemical_amount: number | null
          chemical_substances: string | null
          created_at: string
          discharge_method: string | null
          electricity_usage: number | null
          excess_sludge_volume: number | null
          id: string
          mixer_chemical_status: string | null
          mixer_wastewater_status: string | null
          notes: string | null
          other_equipment_status: string | null
          problems_and_solutions: string | null
          record_date: string
          recorded_by: string | null
          recorder_name: string | null
          sludge_pump_status: string | null
          sludge_pump_used: boolean | null
          treatment_system_status: string | null
          updated_at: string
          wastewater_volume: number | null
          water_pump_status: string | null
          water_usage: number | null
        }
        ComputedFields: never
        Insert: {
          aerator_status?: string | null
          chemical_amount?: number | null
          chemical_substances?: string | null
          created_at?: string
          discharge_method?: string | null
          electricity_usage?: number | null
          excess_sludge_volume?: number | null
          id?: string
          mixer_chemical_status?: string | null
          mixer_wastewater_status?: string | null
          notes?: string | null
          other_equipment_status?: string | null
          problems_and_solutions?: string | null
          record_date: string
          recorded_by?: string | null
          recorder_name?: string | null
          sludge_pump_status?: string | null
          sludge_pump_used?: boolean | null
          treatment_system_status?: string | null
          updated_at?: string
          wastewater_volume?: number | null
          water_pump_status?: string | null
          water_usage?: number | null
        }
        Update: {
          aerator_status?: string | null
          chemical_amount?: number | null
          chemical_substances?: string | null
          created_at?: string
          discharge_method?: string | null
          electricity_usage?: number | null
          excess_sludge_volume?: number | null
          id?: string
          mixer_chemical_status?: string | null
          mixer_wastewater_status?: string | null
          notes?: string | null
          other_equipment_status?: string | null
          problems_and_solutions?: string | null
          record_date?: string
          recorded_by?: string | null
          recorder_name?: string | null
          sludge_pump_status?: string | null
          sludge_pump_used?: boolean | null
          treatment_system_status?: string | null
          updated_at?: string
          wastewater_volume?: number | null
          water_pump_status?: string | null
          water_usage?: number | null
        }
        Relationships: []
      }
      water_assets: {
        Row: {
          created_at: string
          id: string
          install_date: string | null
          lifespan_years: number | null
          name: string
          notes: string | null
          serial_no: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          install_date?: string | null
          lifespan_years?: number | null
          name: string
          notes?: string | null
          serial_no?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          install_date?: string | null
          lifespan_years?: number | null
          name?: string
          notes?: string | null
          serial_no?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      water_chemical_logs: {
        Row: {
          chemical_name: string
          concentration_downstream: number | null
          concentration_upstream: number | null
          created_at: string | null
          id: string
          log_date: string
          log_time: string
          notes: string | null
          ph_downstream: number | null
          ph_upstream: number | null
          recorded_by: string
        }
        ComputedFields: never
        Insert: {
          chemical_name: string
          concentration_downstream?: number | null
          concentration_upstream?: number | null
          created_at?: string | null
          id?: string
          log_date: string
          log_time: string
          notes?: string | null
          ph_downstream?: number | null
          ph_upstream?: number | null
          recorded_by: string
        }
        Update: {
          chemical_name?: string
          concentration_downstream?: number | null
          concentration_upstream?: number | null
          created_at?: string | null
          id?: string
          log_date?: string
          log_time?: string
          notes?: string | null
          ph_downstream?: number | null
          ph_upstream?: number | null
          recorded_by?: string
        }
        Relationships: []
      }
      water_disinfectant_records: {
        Row: {
          check_date: string | null
          check_time: string | null
          chemical_name: string
          created_at: string
          destination_concentration: number
          destination_ph: number
          id: string
          note: string | null
          record_date: string | null
          record_time: string | null
          recorder_name: string | null
          source_concentration: number
          source_ph: number
        }
        ComputedFields: never
        Insert: {
          check_date?: string | null
          check_time?: string | null
          chemical_name?: string
          created_at?: string
          destination_concentration: number
          destination_ph: number
          id?: string
          note?: string | null
          record_date?: string | null
          record_time?: string | null
          recorder_name?: string | null
          source_concentration: number
          source_ph: number
        }
        Update: {
          check_date?: string | null
          check_time?: string | null
          chemical_name?: string
          created_at?: string
          destination_concentration?: number
          destination_ph?: number
          id?: string
          note?: string | null
          record_date?: string | null
          record_time?: string | null
          recorder_name?: string | null
          source_concentration?: number
          source_ph?: number
        }
        Relationships: []
      }
      water_emergency_events: {
        Row: {
          created_at: string
          ended_at: string | null
          ended_by: string | null
          id: string
          notes: string | null
          started_at: string
          started_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          ended_by?: string | null
          id?: string
          notes?: string | null
          started_at?: string
          started_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          ended_by?: string | null
          id?: string
          notes?: string | null
          started_at?: string
          started_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      water_emergency_tests: {
        Row: {
          created_at: string
          fuel_level: string | null
          id: string
          notes: string | null
          pressure_bar: number | null
          pump_status: string
          status: string
          test_date: string
          tester_id: string
          tester_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fuel_level?: string | null
          id?: string
          notes?: string | null
          pressure_bar?: number | null
          pump_status?: string
          status?: string
          test_date?: string
          tester_id: string
          tester_name?: string
        }
        Update: {
          created_at?: string
          fuel_level?: string | null
          id?: string
          notes?: string | null
          pressure_bar?: number | null
          pump_status?: string
          status?: string
          test_date?: string
          tester_id?: string
          tester_name?: string
        }
        Relationships: []
      }
      water_maintenance_schedule: {
        Row: {
          asset_id: string | null
          assigned_to: string | null
          created_at: string
          frequency: string
          frequency_months: number | null
          id: string
          last_done: string | null
          last_inspected_date: string | null
          next_due: string
          notes: string | null
          status: string
          task_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          assigned_to?: string | null
          created_at?: string
          frequency?: string
          frequency_months?: number | null
          id?: string
          last_done?: string | null
          last_inspected_date?: string | null
          next_due: string
          notes?: string | null
          status?: string
          task_name: string
          updated_at?: string
        }
        Update: {
          asset_id?: string | null
          assigned_to?: string | null
          created_at?: string
          frequency?: string
          frequency_months?: number | null
          id?: string
          last_done?: string | null
          last_inspected_date?: string | null
          next_due?: string
          notes?: string | null
          status?: string
          task_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "water_maintenance_schedule_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "water_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      water_maintenance_logs: {
        Row: {
          asset_id: string | null
          asset_name: string
          created_at: string
          id: string
          inspected_on: string
          inspector_id: string
          inspector_name: string
          notes: string | null
          result: string
          schedule_id: string | null
          task_name: string
        }
        Insert: {
          asset_id?: string | null
          asset_name?: string
          created_at?: string
          id?: string
          inspected_on?: string
          inspector_id: string
          inspector_name?: string
          notes?: string | null
          result: string
          schedule_id?: string | null
          task_name: string
        }
        Update: {
          asset_id?: string | null
          asset_name?: string
          created_at?: string
          id?: string
          inspected_on?: string
          inspector_id?: string
          inspector_name?: string
          notes?: string | null
          result?: string
          schedule_id?: string | null
          task_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "water_maintenance_logs_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "water_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "water_maintenance_logs_inspector_id_fkey"
            columns: ["inspector_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "water_maintenance_logs_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "water_maintenance_schedule"
            referencedColumns: ["id"]
          },
        ]
      }
      water_meter_records: {
        Row: {
          created_at: string
          daily_total: number | null
          daily_total_override: number | null
          id: string
          meter_reading: number
          notes: string | null
          record_date: string
          record_time: string
          recorded_by: string
          recorder_name: string
          shift: string
          usage_amount: number
          usage_details: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_total?: number | null
          daily_total_override?: number | null
          id?: string
          meter_reading?: number
          notes?: string | null
          record_date?: string
          record_time?: string
          recorded_by: string
          recorder_name?: string
          shift?: string
          usage_amount?: number
          usage_details?: string | null
        }
        Update: {
          created_at?: string
          daily_total?: number | null
          daily_total_override?: number | null
          id?: string
          meter_reading?: number
          notes?: string | null
          record_date?: string
          record_time?: string
          recorded_by?: string
          recorder_name?: string
          shift?: string
          usage_amount?: number
          usage_details?: string | null
        }
        Relationships: []
      }
      water_pathogen_logs: {
        Row: {
          check_date: string
          check_time: string
          chlorine_value: number | null
          created_at: string
          e_coli: string
          id: string
          inspector_id: string
          inspector_name: string
          notes: string | null
          photo_url: string | null
          sample_point: string
          status: string
          total_coliform: string
        }
        ComputedFields: never
        Insert: {
          check_date?: string
          check_time?: string
          chlorine_value?: number | null
          created_at?: string
          e_coli?: string
          id?: string
          inspector_id: string
          inspector_name?: string
          notes?: string | null
          photo_url?: string | null
          sample_point: string
          status?: string
          total_coliform?: string
        }
        Update: {
          check_date?: string
          check_time?: string
          chlorine_value?: number | null
          created_at?: string
          e_coli?: string
          id?: string
          inspector_id?: string
          inspector_name?: string
          notes?: string | null
          photo_url?: string | null
          sample_point?: string
          status?: string
          total_coliform?: string
        }
        Relationships: []
      }
      water_quality_batch_items: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          parameter_name: string
          sort_order: number
          standard_value: string | null
          test_result: string | null
          unit: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          parameter_name: string
          sort_order?: number
          standard_value?: string | null
          test_result?: string | null
          unit?: string | null
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          parameter_name?: string
          sort_order?: number
          standard_value?: string | null
          test_result?: string | null
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "water_quality_batch_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "water_quality_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      water_quality_batches: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          recorded_by: string
          recorder_name: string
          report_period: string
          test_date: string
          updated_at: string
          water_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          recorded_by: string
          recorder_name?: string
          report_period?: string
          test_date?: string
          updated_at?: string
          water_type?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          recorded_by?: string
          recorder_name?: string
          report_period?: string
          test_date?: string
          updated_at?: string
          water_type?: string
        }
        Relationships: []
      }
      water_quality_logs: {
        Row: {
          check_date: string
          check_point: string
          check_time: string | null
          chemical_type: string | null
          chlorine_downstream: number | null
          chlorine_level: number | null
          chlorine_upstream: number | null
          chlorine_value: number | null
          created_at: string
          disinfectant_name: string | null
          downstream_concentration: number | null
          id: string
          inlet_concentration: number | null
          inlet_ph: number | null
          inspector_name: string | null
          notes: string | null
          outlet_concentration: number | null
          outlet_ph: number | null
          ph_downstream: number | null
          ph_level: number | null
          ph_upstream: number | null
          ph_value: number | null
          recorded_by: string
          source_concentration: number | null
          source_ph: number | null
          status: string
          turbidity_value: number | null
          upstream_concentration: number | null
        }
        ComputedFields: never
        Insert: {
          check_date?: string
          check_point?: string
          check_time?: string | null
          chemical_type?: string | null
          chlorine_downstream?: number | null
          chlorine_level?: number | null
          chlorine_upstream?: number | null
          chlorine_value?: number | null
          created_at?: string
          disinfectant_name?: string | null
          downstream_concentration?: number | null
          id?: string
          inlet_concentration?: number | null
          inlet_ph?: number | null
          inspector_name?: string | null
          notes?: string | null
          outlet_concentration?: number | null
          outlet_ph?: number | null
          ph_downstream?: number | null
          ph_level?: number | null
          ph_upstream?: number | null
          ph_value?: number | null
          recorded_by: string
          source_concentration?: number | null
          source_ph?: number | null
          status?: string
          turbidity_value?: number | null
          upstream_concentration?: number | null
        }
        Update: {
          check_date?: string
          check_point?: string
          check_time?: string | null
          chemical_type?: string | null
          chlorine_downstream?: number | null
          chlorine_level?: number | null
          chlorine_upstream?: number | null
          chlorine_value?: number | null
          created_at?: string
          disinfectant_name?: string | null
          downstream_concentration?: number | null
          id?: string
          inlet_concentration?: number | null
          inlet_ph?: number | null
          inspector_name?: string | null
          notes?: string | null
          outlet_concentration?: number | null
          outlet_ph?: number | null
          ph_downstream?: number | null
          ph_level?: number | null
          ph_upstream?: number | null
          ph_value?: number | null
          recorded_by?: string
          source_concentration?: number | null
          source_ph?: number | null
          status?: string
          turbidity_value?: number | null
          upstream_concentration?: number | null
        }
        Relationships: []
      }
      wayfinding_buildings: {
        Row: {
          aliases: string[]
          building_key: string
          category: string
          created_at: string
          description: string
          id: string
          name: string
          node_key: string
          short_name: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          building_key: string
          category?: string
          created_at?: string
          description?: string
          id?: string
          name: string
          node_key: string
          short_name?: string
          x?: number
          y?: number
        }
        Update: {
          aliases?: string[]
          building_key?: string
          category?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          node_key?: string
          short_name?: string
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "wayfinding_buildings_node_key_fkey"
            columns: ["node_key"]
            isOneToOne: false
            referencedRelation: "wayfinding_nodes"
            referencedColumns: ["node_key"]
          },
        ]
      }
      wayfinding_edges: {
        Row: {
          created_at: string
          from_node_key: string
          id: string
          to_node_key: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_node_key: string
          id?: string
          to_node_key: string
          weight?: number | null
        }
        Update: {
          created_at?: string
          from_node_key?: string
          id?: string
          to_node_key?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "wayfinding_edges_from_node_key_fkey"
            columns: ["from_node_key"]
            isOneToOne: false
            referencedRelation: "wayfinding_nodes"
            referencedColumns: ["node_key"]
          },
          {
            foreignKeyName: "wayfinding_edges_to_node_key_fkey"
            columns: ["to_node_key"]
            isOneToOne: false
            referencedRelation: "wayfinding_nodes"
            referencedColumns: ["node_key"]
          },
        ]
      }
      wayfinding_nodes: {
        Row: {
          created_at: string
          id: string
          is_assembly_point: boolean
          label: string
          node_key: string
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_assembly_point?: boolean
          label?: string
          node_key: string
          x?: number
          y?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_assembly_point?: boolean
          label?: string
          node_key?: string
          x?: number
          y?: number
        }
        Relationships: []
      }
      wayfinding_routes: {
        Row: {
          created_at: string
          description: string
          from_building_key: string
          id: string
          node_path: string[]
          to_building_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          from_building_key: string
          id?: string
          node_path?: string[]
          to_building_key: string
        }
        Update: {
          created_at?: string
          description?: string
          from_building_key?: string
          id?: string
          node_path?: string[]
          to_building_key?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_department_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      record_water_maintenance: {
        Args: {
          p_inspected_on: string
          p_notes: string
          p_result: string
          p_schedule_id: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user" | "technician" | "manager"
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
      app_role: ["admin", "user", "technician", "manager"],
    },
  },
} as const
