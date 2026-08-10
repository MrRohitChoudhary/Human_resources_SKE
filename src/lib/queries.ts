import type { AttendanceRecord, Employee, SalaryRecord } from "@/lib/database.types";
import { monthStart, shiftMonth } from "@/lib/format";
import { getSupabase } from "@/lib/supabase";

export async function fetchEmployees(): Promise<Employee[]> {
  const { data, error } = await getSupabase()
    .from("employees")
    .select("*")
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Employee[];
}

export async function fetchAttendance(
  monthKeyValue: string,
  employeeId?: string,
): Promise<AttendanceRecord[]> {
  let query = getSupabase()
    .from("attendance")
    .select("*")
    .gte("date", monthStart(monthKeyValue))
    .lt("date", monthStart(shiftMonth(monthKeyValue, 1)))
    .order("date", { ascending: true });
  if (employeeId) query = query.eq("employee_id", employeeId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as AttendanceRecord[];
}

export async function fetchSalary(
  monthKeyValue: string,
  employeeId?: string,
): Promise<SalaryRecord[]> {
  let query = getSupabase().from("salary").select("*").eq("month", monthStart(monthKeyValue));
  if (employeeId) query = query.eq("employee_id", employeeId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as SalaryRecord[];
}

export async function upsertSalary(input: {
  employee_id: string;
  month: string;
  monthly_salary: number;
  advance: number;
  paid: number;
}) {
  const { error } = await getSupabase()
    .from("salary")
    .upsert({ ...input, month: monthStart(input.month) }, { onConflict: "employee_id,month" });
  if (error) throw error;
}

export async function setAttendance(input: {
  employee_id: string;
  date: string;
  status: string;
  remarks?: string | null;
}) {
  const { error } = await getSupabase()
    .from("attendance")
    .upsert(
      {
        employee_id: input.employee_id,
        date: input.date,
        status: input.status,
        remarks: input.remarks ?? null,
      },
      { onConflict: "employee_id,date" },
    );
  if (error) throw error;
}

export async function clearAttendance(employeeId: string, date: string) {
  const { error } = await getSupabase()
    .from("attendance")
    .delete()
    .eq("employee_id", employeeId)
    .eq("date", date);
  if (error) throw error;
}
