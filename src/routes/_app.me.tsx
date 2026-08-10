import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Printer } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { AttendanceStatus } from "@/lib/database.types";
import { printPage } from "@/lib/export";
import {
  STATUS_META,
  dayNumber,
  daysInMonth,
  money,
  monthKey,
  monthLabel,
  shiftMonth,
  weekdayOfMonthStart,
} from "@/lib/format";
import { fetchAttendance, fetchSalary } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/me")({
  head: () => ({
    meta: [
      { title: "My Records — Shree Krushn Enterprises" },
      {
        name: "description",
        content: "View your own attendance calendar and monthly salary status.",
      },
      { property: "og:title", content: "My Records — Shree Krushn Enterprises" },
      {
        property: "og:description",
        content: "Employee self-service attendance and salary view.",
      },
    ],
  }),
  component: MyRecordsPage,
});

function MyRecordsPage() {
  const { employee } = useAuth();
  const [month, setMonth] = useState(monthKey());
  const employeeId = employee?.id;

  const attendance = useQuery({
    queryKey: ["attendance", month, employeeId],
    queryFn: () => fetchAttendance(month, employeeId!),
    enabled: Boolean(employeeId),
  });
  const salary = useQuery({
    queryKey: ["salary", month, employeeId],
    queryFn: () => fetchSalary(month, employeeId!),
    enabled: Boolean(employeeId),
  });

  if (!employeeId) {
    return (
      <AppShell title="My Records">
        <p className="card-elevated p-6 text-sm text-muted-foreground">
          Your login is not linked to an employee record yet. Please contact the owner.
        </p>
      </AppShell>
    );
  }

  const byDate = new Map((attendance.data ?? []).map((row) => [row.date, row]));
  const record = salary.data?.[0];
  const total = Number(record?.monthly_salary ?? employee?.monthly_salary ?? 0);
  const advance = Number(record?.advance ?? 0);
  const paid = Number(record?.paid ?? 0);
  const pending = Math.max(0, total - advance - paid);

  return (
    <AppShell
      title={`Hello, ${employee?.name ?? "there"}`}
      description={`Your attendance and salary for ${monthLabel(month)}.`}
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-[140px] text-center text-sm font-medium">{monthLabel(month)}</span>
          <Button variant="outline" size="icon" onClick={() => setMonth(shiftMonth(month, 1))}>
            <ChevronRight className="size-4" />
          </Button>
          <Button variant="outline" className="gap-2" onClick={printPage}>
            <Printer className="size-4" /> Print
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Monthly salary", value: money(total) },
          { label: "Advance taken", value: money(advance) },
          { label: "Paid", value: money(paid) },
          { label: "Pending", value: money(pending) },
        ].map((item) => (
          <div key={item.label} className="card-elevated p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{item.label}</p>
            <p className="font-display text-xl font-semibold">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="card-elevated mt-6 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          {(Object.keys(STATUS_META) as AttendanceStatus[]).map((status) => (
            <span
              key={status}
              className={cn("rounded-full px-3 py-1 text-xs font-medium", STATUS_META[status].className)}
            >
              {STATUS_META[status].label}:{" "}
              {(attendance.data ?? []).filter((row) => row.status === status).length}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium uppercase text-muted-foreground">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="mt-1.5 grid grid-cols-7 gap-1.5">
          {Array.from({ length: weekdayOfMonthStart(month) }).map((_, index) => (
            <span key={`blank-${index}`} />
          ))}
          {daysInMonth(month).map((date) => {
            const status = byDate.get(date)?.status as AttendanceStatus | undefined;
            return (
              <div
                key={date}
                className={cn(
                  "flex aspect-square flex-col items-center justify-center rounded-lg border border-border text-sm",
                  status ? STATUS_META[status].className : "bg-card",
                )}
              >
                <span className="font-semibold">{dayNumber(date)}</span>
                {status && <span className="text-[10px]">{STATUS_META[status].short}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
