import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Download, Printer } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { exportToExcel, printPage } from "@/lib/export";
import { money, monthKey, monthLabel, shiftMonth } from "@/lib/format";
import { fetchAttendance, fetchEmployees, fetchSalary } from "@/lib/queries";

export const Route = createFileRoute("/_app/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Shree Krushn Enterprises" },
      {
        name: "description",
        content:
          "Monthly attendance and salary summary for Shree Krushn Enterprises, ready to export to Excel or print.",
      },
      { property: "og:title", content: "Reports — Shree Krushn Enterprises" },
      {
        property: "og:description",
        content: "Export attendance and salary summaries to Excel or print them.",
      },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { isOwner } = useAuth();
  const [month, setMonth] = useState(monthKey());

  const employees = useQuery({ queryKey: ["employees"], queryFn: fetchEmployees });
  const attendance = useQuery({
    queryKey: ["attendance", month],
    queryFn: () => fetchAttendance(month),
  });
  const salary = useQuery({ queryKey: ["salary", month], queryFn: () => fetchSalary(month) });

  if (!isOwner) {
    return (
      <AppShell title="Reports">
        <p className="card-elevated p-6 text-sm text-muted-foreground">Owner access only.</p>
      </AppShell>
    );
  }

  const rows = (employees.data ?? []).map((employee) => {
    const records = (attendance.data ?? []).filter((row) => row.employee_id === employee.id);
    const salaryRow = (salary.data ?? []).find((row) => row.employee_id === employee.id);
    const total = Number(salaryRow?.monthly_salary ?? employee.monthly_salary ?? 0);
    const advance = Number(salaryRow?.advance ?? 0);
    const paid = Number(salaryRow?.paid ?? 0);
    return {
      Employee: employee.name,
      Designation: employee.designation ?? "",
      Present: records.filter((row) => row.status === "present").length,
      Absent: records.filter((row) => row.status === "absent").length,
      "Half Day": records.filter((row) => row.status === "half_day").length,
      Leave: records.filter((row) => row.status === "leave").length,
      "Monthly Salary": total,
      Advance: advance,
      Paid: paid,
      Pending: Math.max(0, total - advance - paid),
    };
  });

  return (
    <AppShell
      title="Reports"
      description={`Attendance and salary summary for ${monthLabel(month)}.`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-[140px] text-center text-sm font-medium">{monthLabel(month)}</span>
          <Button variant="outline" size="icon" onClick={() => setMonth(shiftMonth(month, 1))}>
            <ChevronRight className="size-4" />
          </Button>
          <Button
            className="gap-2"
            onClick={() => exportToExcel(rows, `SKE-report-${month}`, monthLabel(month))}
          >
            <Download className="size-4" /> Excel
          </Button>
          <Button variant="outline" className="gap-2" onClick={printPage}>
            <Printer className="size-4" /> Print
          </Button>
        </div>
      }
    >
      <div className="card-elevated overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-secondary/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Employee</th>
              <th className="px-4 py-3 font-semibold">Designation</th>
              <th className="px-4 py-3 text-right font-semibold">P</th>
              <th className="px-4 py-3 text-right font-semibold">A</th>
              <th className="px-4 py-3 text-right font-semibold">H</th>
              <th className="px-4 py-3 text-right font-semibold">L</th>
              <th className="px-4 py-3 text-right font-semibold">Salary</th>
              <th className="px-4 py-3 text-right font-semibold">Advance</th>
              <th className="px-4 py-3 text-right font-semibold">Paid</th>
              <th className="px-4 py-3 text-right font-semibold">Pending</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.Employee}>
                <td className="px-4 py-3 font-medium text-foreground">{row.Employee}</td>
                <td className="px-4 py-3">{row.Designation || "—"}</td>
                <td className="px-4 py-3 text-right">{row.Present}</td>
                <td className="px-4 py-3 text-right">{row.Absent}</td>
                <td className="px-4 py-3 text-right">{row["Half Day"]}</td>
                <td className="px-4 py-3 text-right">{row.Leave}</td>
                <td className="px-4 py-3 text-right">{money(row["Monthly Salary"])}</td>
                <td className="px-4 py-3 text-right">{money(row.Advance)}</td>
                <td className="px-4 py-3 text-right">{money(row.Paid)}</td>
                <td className="px-4 py-3 text-right font-semibold">{money(row.Pending)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-muted-foreground">
                  No data for this month.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
