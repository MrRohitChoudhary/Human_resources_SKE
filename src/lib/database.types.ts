export type AttendanceStatus = "present" | "absent" | "half_day" | "leave";
export type AppRole = "owner" | "employee";

export interface Employee {
  id: string;
  user_id: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  designation: string | null;
  date_of_joining: string | null;
  monthly_salary: number;
  daily_salary: number;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  date: string;
  status: AttendanceStatus;
  remarks: string | null;
  created_at: string;
}

export interface SalaryRecord {
  id: string;
  employee_id: string;
  month: string;
  monthly_salary: number;
  advance: number;
  paid: number;
  pending: number;
  created_at: string;
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role: AppRole;
}

type Insert<T, Optional extends keyof T> = Omit<T, "id" | "created_at" | Optional> &
  Partial<Pick<T, Optional>>;

export interface Database {
  public: {
    Tables: {
      employees: {
        Row: Employee;
        Insert: Insert<Employee, "user_id">;
        Update: Partial<Employee>;
        Relationships: [];
      };
      attendance: {
        Row: AttendanceRecord;
        Insert: Insert<AttendanceRecord, "remarks">;
        Update: Partial<AttendanceRecord>;
        Relationships: [];
      };
      salary: {
        Row: SalaryRecord;
        Insert: Omit<SalaryRecord, "id" | "created_at" | "pending">;
        Update: Partial<Omit<SalaryRecord, "pending">>;
        Relationships: [];
      };
      user_roles: {
        Row: UserRoleRow;
        Insert: Omit<UserRoleRow, "id">;
        Update: Partial<UserRoleRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      claim_owner: { Args: Record<string, never>; Returns: boolean };
      has_role: { Args: { _user_id: string; _role: AppRole }; Returns: boolean };
    };
    Enums: {
      app_role: AppRole;
      attendance_status: AttendanceStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
