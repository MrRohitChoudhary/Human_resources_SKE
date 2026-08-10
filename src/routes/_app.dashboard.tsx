import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  FileBarChart,
  IndianRupee,
  UserPlus,
  Users,
  Wallet,
  CircleCheck,
  CircleX,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { money, monthKey, todayISO } from "@/lib/format";
import { fetchAttendance, fetchEmployees, fetchSalary } from "@/lib/queries";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Owner Dashboard — Shree Krushn Enterprises" },
      {
        name: "description",
        content:
          "Daily attendance snapshot and salary totals for Shree Krushn Enterprises staff.",
      },
      { property: "og:title", content: "Owner Dashboard — Shree Krushn Enterprises" },
      {
        property: "og:description",
        content: "Attendance and salary overview for Shree Krushn Enterprises.",
      },
    ],
  }),
  component: DashboardPage,
});

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  icon: typeof Users;
  accent?: boolean;
}) {
  return (
    <div className="card-elevated flex items-center gap-4 p-5">
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
          accent ? "bg-accent/25 text-accent-foreground" : "bg-primary/10 text-primary"
        }`}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 font-display text-xl font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}

function DashboardPage() {
  const { isOwner } = useAuth();
  const month = monthKey();
  const today = todayISO();

  const employees = useQuery({ queryKey: ["employees"], queryFn: fetchEmployees });
  const attendance = useQuery({
    queryKey: ["attendance", month],
    queryFn: () => fetchAttendance(month),
  });
  const salary = useQuery({ queryKey: ["salary", month], queryFn: () => fetchSalary(month) });

  if (!isOwner) {
    return (
      <AppShell title="Dashboard">
        <div className="card-elevated p-6 text-sm text-muted-foreground">
          This area is for the owner. Open{" "}
          <Link className="font-medium text-primary underline" to="/me">
            My Records
          </Link>{" "}
          to see your attendance and salary.
        </div>
      </AppShell>
    );
  }

  const todays = (attendance.data ?? []).filter((row) => row.date === today);
  const present = todays.filter((row) => row.status === "present" || row.status === "half_day").length;
  const absent = todays.filter((row) => row.status === "absent").length;
  const paid = (salary.data ?? []).reduce((sum, row) => sum + Number(row.paid ?? 0), 0);
  const pending = (salary.data ?? []).reduce(
    (sum, row) =>
      sum + Math.max(0, Number(row.monthly_salary ?? 0) - Number(row.advance ?? 0) - Number(row.paid ?? 0)),
    0,
  );

  return (
    <AppShell title="Dashboard" description="Today's attendance and this month's salary at a glance.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Employees" value={String(employees.data?.length ?? 0)} icon={Users} />
        <StatCard label="Present Today" value={String(present)} icon={CircleCheck} />
        <StatCard label="Absent Today" value={String(absent)} icon={CircleX} />
        <StatCard label="Paid This Month" value={money(paid)} icon={IndianRupee} accent />
        <StatCard label="Pending Salary" value={money(pending)} icon={Wallet} accent />
      </div>

      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-foreground">Quick actions</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Button asChild size="lg" className="h-14 justify-start gap-3">
            <Link to="/employees">
              <UserPlus className="size-5" /> Add Employee
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-14 justify-start gap-3">
            <Link to="/attendance">
              <CalendarCheck className="size-5" /> Attendance
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-14 justify-start gap-3">
            <Link to="/salary">
              <Wallet className="size-5" /> Salary
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-14 justify-start gap-3">
            <Link to="/reports">
              <FileBarChart className="size-5" /> Reports
            </Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
