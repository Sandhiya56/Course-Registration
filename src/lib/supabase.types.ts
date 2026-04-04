// ============================================================
// Supabase Database Types for EduEnroll LMS
//
// The shape here MUST match what @supabase/supabase-js v2 expects.
// Every section (Views, Functions, Enums, CompositeTypes) must be
// present even if empty — otherwise table types resolve to `never`.
// ============================================================

export type UserRole = "student" | "teacher";
export type EnrollmentStatus = "pending" | "approved" | "rejected";
export type LessonType = "pdf" | "video";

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
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: UserRole;
          bio: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          role: UserRole;
          bio?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          bio?: string | null;
        };
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          title: string;
          description: string;
          instructor_id: string;
          instructor_name: string;
          category: string;
          total_seats: number;
          seats_remaining: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          instructor_id: string;
          instructor_name: string;
          category: string;
          total_seats: number;
          seats_remaining: number;
          created_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          category?: string;
          total_seats?: number;
          seats_remaining?: number;
        };
        Relationships: [
          {
            foreignKeyName: "courses_instructor_id_fkey";
            columns: ["instructor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      lessons: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          type: LessonType;
          url: string | null;
          storage_path: string | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          type: LessonType;
          url?: string | null;
          storage_path?: string | null;
          order_index: number;
          created_at?: string;
        };
        Update: {
          title?: string;
          type?: LessonType;
          url?: string | null;
          storage_path?: string | null;
          order_index?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          }
        ];
      };
      enrollments: {
        Row: {
          id: string;
          student_id: string;
          course_id: string;
          status: EnrollmentStatus;
          applied_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          course_id: string;
          status?: EnrollmentStatus;
          applied_at?: string;
        };
        Update: {
          status?: EnrollmentStatus;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          }
        ];
      };
      lesson_progress: {
        Row: {
          id: string;
          student_id: string;
          lesson_id: string;
          completed: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          lesson_id: string;
          completed: boolean;
          updated_at?: string;
        };
        Update: {
          completed?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_progress_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      decrement_seats: {
        Args: { course_id_arg: string };
        Returns: undefined;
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
