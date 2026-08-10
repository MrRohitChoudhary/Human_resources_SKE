import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { AttendanceStatus } from "@/lib/database.types";
import {
  STATUS_META,
  daysInMonth,
  dayNumber,
  monthKey,
  monthLabel,
  shiftMonth,
  weekdayOfMonthStart,
} from "@/lib/format";
import { clearAttendance, fetchAttendance, fetchEmployees, setAttendance } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/attendance")({
  head: () => ({
    meta: [
      { title: "Attendance — Shree Krushn Enterprises" },
      {
        name: "description",
        content:
          "Mark present, absent, half day or leave for each employee on a monthly calendar.",
      },
      { property: "og:title", content: "Attendance — Shree Krushn Enterprises" },
      {
        property: "og:description",
        content: "Monthly attendance calendar for Shree Krushn Enterprises staff.",
      },
    ],
  }),
  component: AttendancePage,
});

const STATUSES: AttendanceStatus[] = ["present", "absent", "half_day", "leave"];

function AttendancePage() {
  const { isOwner } = useAuth();
  const queryClient = useQueryClient();
  const [month, setMonth] = useState(monthKey());
  const [employeeId, setEmployeeId] = useState<string>("");

  const employees = useQuery({ queryKey: ["employees"], queryFn: fetchEmployees });

  useEffect(() => {
    if (!employeeId && employees.data?.length) setEmployeeId(employees.data[0]!.id);
  }, [employees.data, employeeId]);

  const attendance = useQuery({
    queryKey: ["attendance", month, employeeId],
    queryFn: () => fetchAttendance(month, employeeId),
    enabled: Boolean(employeeId),
  });

  const mark = useMutation({
    mutationFn: async (input: { date: string; status: AttendanceStatus | null }) => {
      if (input.status === null) {
        await clearAttendance(employeeId, input.date);
        return;
      }
      await setAttendance({ employee_id: employeeId, date: input.date, status: input.status });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["attendance"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!isOwner) {
    return (
      <AppShell title="Attendance">
        <p className="card-elevated p-6 text-sm text-muted-foreground">Owner access only.</p>
      </AppShell>
    );
  }

  const byDate = new Map((attendance.data ?? []).map((row) => [row.date, row]));
  const days = daysInMonth(month);
  const leadingBlanks = weekdayOfMonthStart(month);
  const counts = STATUSES.map((status) => ({
    status,
    total: (attendance.data ?? []).filter((row) => row.status === status).length,
  }));

  function cycle(date: string) {
    const current = byDate.get(date)?.status as AttendanceStatus | undefined;
    const index = current ? STATUSES.indexOf(current) : -1;
    const next = index === STATUSES.length - 1 ? null : STATUSES[index + 1]!;
    mark.mutate({ date, status: next });
  }

  return (
    <AppShell
      title="Attendance"
      description="Tap a day to cycle Present → Absent → Half Day → Leave → clear."
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-[140px] text-center text-sm font-medium">{monthLabel(month)}</span>
          <Button variant="outline" size="icon" onClick={() => setMonth(shiftMonth(month, 1))}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="card-elevated max-h-[520px] overflow-y-auto p-2">
          {(employees.data ?? []).map((employee) => (
            <button
              key={employee.id}
              type="button"
              onClick={() => setEmployeeId(employee.id)}
              className={cn(
                "w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                employee.id === employeeId
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-secondary",
              )}
            >
              <span className="block font-medium">{employee.name}</span>
              <span
                className={cn(
                  "block text-xs",
                  employee.id === employeeId
                    ? "text-primary-foreground/75"
                    : "text-muted-foreground",
                )}
              >
                {employee.designation ?? "Staff"}
              </span>
            </button>
          ))}
          {employees.data?.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">Add an employee first.</p>
          )}
        </div>

        <div className="card-elevated p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {counts.map(({ status, total }) => (
              <span
                key={status}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium",
                  STATUS_META[status].className,
                )}
              >
                {STATUS_META[status].label}: {total}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium uppercase text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-7 gap-1.5">
            {Array.from({ length: leadingBlanks }).map((_, index) => (
              <span key={`blank-${index}`} />
            ))}
            {days.map((date) => {
              const record = byDate.get(date);
              const status = record?.status as AttendanceStatus | undefined;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={!employeeId}
                  onClick={() => cycle(date)}
                  className={cn(
                    "flex aspect-square flex-col items-center justify-center rounded-lg border border-border text-sm transition-colors",
                    status ? STATUS_META[status].className : "bg-card hover:bg-secondary",
                  )}
                >
                  <span className="font-semibold">{dayNumber(date)}</span>
                  {status && <span className="text-[10px]">{STATUS_META[status].short}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
