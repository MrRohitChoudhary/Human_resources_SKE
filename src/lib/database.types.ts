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
