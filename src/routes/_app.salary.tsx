import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { money, monthKey, monthLabel, shiftMonth } from "@/lib/format";
import { fetchEmployees, fetchSalary, upsertSalary } from "@/lib/queries";

export const Route = createFileRoute("/_app/salary")({
  head: () => ({
    meta: [
      { title: "Salary — Shree Krushn Enterprises" },
      {
        name: "description",
        content:
          "Track monthly salary, advances and payments per employee with automatic pending balance.",
      },
      { property: "og:title", content: "Salary — Shree Krushn Enterprises" },
      {
        property: "og:description",
        content: "Monthly salary register for Shree Krushn Enterprises.",
      },
    ],
  }),
  component: SalaryPage,
});

type Draft = { monthly_salary: string; advance: string; paid: string };

function SalaryPage() {
  const { isOwner } = useAuth();
  const queryClient = useQueryClient();
  const [month, setMonth] = useState(monthKey());
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  const employees = useQuery({ queryKey: ["employees"], queryFn: fetchEmployees });
  const salary = useQuery({
    queryKey: ["salary", month],
    queryFn: () => fetchSalary(month),
  });

  useEffect(() => {
    if (!employees.data || !salary.data) return;
    const next: Record<string, Draft> = {};
    for (const employee of employees.data) {
      const record = salary.data.find((row) => row.employee_id === employee.id);
      next[employee.id] = {
        monthly_salary: String(record?.monthly_salary ?? employee.monthly_salary ?? 0),
        advance: String(record?.advance ?? 0),
        paid: String(record?.paid ?? 0),
      };
    }
    setDrafts(next);
  }, [employees.data, salary.data]);

  const save = useMutation({
    mutationFn: async (employeeId: string) => {
      const draft = drafts[employeeId];
      if (!draft) return;
      await upsertSalary({
        employee_id: employeeId,
        month,
        monthly_salary: Number(draft.monthly_salary || 0),
        advance: Number(draft.advance || 0),
        paid: Number(draft.paid || 0),
      });
    },
    onSuccess: async () => {
      toast.success("Salary saved");
      await queryClient.invalidateQueries({ queryKey: ["salary"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!isOwner) {
    return (
      <AppShell title="Salary">
        <p className="card-elevated p-6 text-sm text-muted-foreground">Owner access only.</p>
      </AppShell>
    );
  }

  function update(employeeId: string, field: keyof Draft, value: string) {
    setDrafts((current) => ({
      ...current,
      [employeeId]: { ...(current[employeeId] as Draft), [field]: value },
    }));
  }

  const totals = (employees.data ?? []).reduce(
    (accumulator, employee) => {
      const draft = drafts[employee.id];
      const total = Number(draft?.monthly_salary ?? 0);
      const advance = Number(draft?.advance ?? 0);
      const paid = Number(draft?.paid ?? 0);
      accumulator.total += total;
      accumulator.paid += paid + advance;
      accumulator.pending += Math.max(0, total - advance - paid);
      return accumulator;
    },
    { total: 0, paid: 0, pending: 0 },
  );

  return (
    <AppShell
      title="Salary"
      description="Salary, advance and paid amounts for the selected month. Pending updates automatically."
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
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="card-elevated p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Total salary</p>
          <p className="font-display text-xl font-semibold">{money(totals.total)}</p>
        </div>
        <div className="card-elevated p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Paid + advance</p>
          <p className="font-display text-xl font-semibold">{money(totals.paid)}</p>
        </div>
        <div className="card-elevated p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Pending</p>
          <p className="font-display text-xl font-semibold text-destructive">
            {money(totals.pending)}
          </p>
        </div>
      </div>

      <div className="card-elevated overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-secondary/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Employee</th>
              <th className="px-4 py-3 font-semibold">Monthly salary</th>
              <th className="px-4 py-3 font-semibold">Advance</th>
              <th className="px-4 py-3 font-semibold">Paid</th>
              <th className="px-4 py-3 text-right font-semibold">Pending</th>
              <th className="px-4 py-3 text-right font-semibold">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(employees.data ?? []).map((employee) => {
              const draft = drafts[employee.id] ?? { monthly_salary: "0", advance: "0", paid: "0" };
              const pending = Math.max(
                0,
                Number(draft.monthly_salary || 0) -
                  Number(draft.advance || 0) -
                  Number(draft.paid || 0),
              );
              return (
                <tr key={employee.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{employee.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {employee.designation ?? "Staff"}
                    </p>
                  </td>
                  {(["monthly_salary", "advance", "paid"] as const).map((field) => (
                    <td key={field} className="px-4 py-3">
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        className="w-32"
                        value={draft[field]}
                        onChange={(event) => update(employee.id, field, event.target.value)}
                      />
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right font-semibold">{money(pending)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      onClick={() => save.mutate(employee.id)}
                      disabled={save.isPending}
                    >
                      <Save className="size-4" /> Save
                    </Button>
                  </td>
                </tr>
              );
            })}
            {employees.data?.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  Add employees to record salary.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
