import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarCheck,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  Wallet,
  UserRound,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { BrandFooter, BrandLockup } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { BRAND } from "@/lib/branding";
import { cn } from "@/lib/utils";

const OWNER_NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/employees", label: "Employees", icon: Users },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck },
  { to: "/salary", label: "Salary", icon: Wallet },
  { to: "/reports", label: "Reports", icon: FileBarChart },
] as const;

const EMPLOYEE_NAV = [{ to: "/me", label: "My Records", icon: UserRound }] as const;

export function AppShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { isOwner, signOut, session, employee } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const nav = isOwner ? OWNER_NAV : EMPLOYEE_NAV;

  async function handleSignOut() {
    await signOut();
    void navigate({ to: "/", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="no-print sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <BrandLockup subtitle={isOwner ? "Owner Portal" : "Employee Portal"} />

          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-foreground">
                {employee?.name ?? session?.user.email}
              </p>
              <p className="text-[11px] text-muted-foreground">{isOwner ? "Owner" : "Employee"}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleSignOut} className="gap-1.5">
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Toggle menu"
              onClick={() => setOpen((value) => !value)}
            >
              <Menu className="size-5" />
            </Button>
          </div>
        </div>

        {open && (
          <nav className="grid gap-1 border-t border-border px-4 py-3 lg:hidden">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary"
                activeProps={{ className: "bg-primary text-primary-foreground" }}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
              {title}
            </h1>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="no-print flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        <div className="hidden print:mb-4 print:block">
          <p className="font-display text-lg font-semibold">{BRAND.name}</p>
          <p className="text-xs">Contact: {BRAND.phones.join(" / ")}</p>
        </div>
        {children}
      </main>

      <div className={cn("no-print")}>
        <BrandFooter />
      </div>
    </div>
  );
}
