import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import type { Employee } from "@/lib/database.types";
import { createEmployeeLogin } from "@/lib/employee-login.functions";
import { money } from "@/lib/format";
import { fetchEmployees } from "@/lib/queries";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/_app/employees")({
  head: () => ({
    meta: [
      { title: "Employees — Shree Krushn Enterprises" },
      {
        name: "description",
        content: "Add, edit and search Shree Krushn Enterprises employees and their salary details.",
      },
      { property: "og:title", content: "Employees — Shree Krushn Enterprises" },
      {
        property: "og:description",
        content: "Employee records for Shree Krushn Enterprises.",
      },
    ],
  }),
  component: EmployeesPage,
});

type FormState = {
  name: string;
  phone: string;
  email: string;
  designation: string;
  date_of_joining: string;
  monthly_salary: string;
  daily_salary: string;
};

const EMPTY: FormState = {
  name: "",
  phone: "",
  email: "",
  designation: "",
  date_of_joining: "",
  monthly_salary: "",
  daily_salary: "",
};

function EmployeesPage() {
  const { isOwner, session } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [open, setOpen] = useState(false);
  const [loginFor, setLoginFor] = useState<Employee | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const employees = useQuery({ queryKey: ["employees"], queryFn: fetchEmployees });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return employees.data ?? [];
    return (employees.data ?? []).filter((employee) =>
      [employee.name, employee.phone, employee.designation]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term)),
    );
  }, [employees.data, search]);

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        designation: form.designation.trim() || null,
        date_of_joining: form.date_of_joining || null,
        monthly_salary: Number(form.monthly_salary || 0),
        daily_salary: Number(form.daily_salary || 0),
      };
      const supabase = getSupabase();
      const { error } = editing
        ? await supabase.from("employees").update(payload).eq("id", editing.id)
        : await supabase.from("employees").insert(payload);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success(editing ? "Employee updated" : "Employee added");
      setOpen(false);
      setEditing(null);
      setForm(EMPTY);
      await queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: async (employee: Employee) => {
      const { error } = await getSupabase().from("employees").delete().eq("id", employee.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Employee deleted");
      await queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const saveLogin = useMutation({
    mutationFn: async () => {
      if (!loginFor) return;
      const token = session?.access_token;
      if (!token) throw new Error("Session expired, please sign in again");
      await createEmployeeLogin({
        data: {
          accessToken: token,
          employeeId: loginFor.id,
          email: loginEmail.trim(),
          password: loginPassword,
        },
      });
    },
    onSuccess: async () => {
      toast.success("Login saved");
      setLoginFor(null);
      setLoginEmail("");
      setLoginPassword("");
      await queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!isOwner) {
    return (
      <AppShell title="Employees">
        <p className="card-elevated p-6 text-sm text-muted-foreground">Owner access only.</p>
      </AppShell>
    );
  }

  function openAdd() {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  }

  function openEdit(employee: Employee) {
    setEditing(employee);
    setForm({
      name: employee.name ?? "",
      phone: employee.phone ?? "",
      email: employee.email ?? "",
      designation: employee.designation ?? "",
      date_of_joining: employee.date_of_joining ?? "",
      monthly_salary: String(employee.monthly_salary ?? ""),
      daily_salary: String(employee.daily_salary ?? ""),
    });
    setOpen(true);
  }

  return (
    <AppShell
      title="Employees"
      description="Manage staff records, salary rates and portal logins."
      actions={
        <Button onClick={openAdd} className="gap-2">
          <Plus className="size-4" /> Add Employee
        </Button>
      }
    >
      <div className="card-elevated overflow-hidden">
        <div className="border-b border-border p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, phone or designation"
              className="pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-secondary/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Designation</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 text-right font-semibold">Monthly</th>
                <th className="px-4 py-3 text-right font-semibold">Daily</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((employee) => (
                <tr key={employee.id} className="hover:bg-secondary/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{employee.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {employee.email ?? "No email"}
                      {employee.user_id ? " · login active" : " · no login"}
                    </p>
                  </td>
                  <td className="px-4 py-3">{employee.phone ?? "—"}</td>
                  <td className="px-4 py-3">{employee.designation ?? "—"}</td>
                  <td className="px-4 py-3">{employee.date_of_joining ?? "—"}</td>
                  <td className="px-4 py-3 text-right">{money(employee.monthly_salary)}</td>
                  <td className="px-4 py-3 text-right">{money(employee.daily_salary)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Set login"
                        onClick={() => {
                          setLoginFor(employee);
                          setLoginEmail(employee.email ?? "");
                          setLoginPassword("");
                        }}
                      >
                        <KeyRound className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => openEdit(employee)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => {
                          if (confirm(`Delete ${employee.name}? This removes their records.`)) {
                            remove.mutate(employee);
                          }
                        }}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    {employees.isLoading ? "Loading…" : "No employees found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit employee" : "Add employee"}</DialogTitle>
            <DialogDescription>Basic details used for attendance and salary.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate();
            }}
          >
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="empEmail">Email</Label>
              <Input
                id="empEmail"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="designation">Designation</Label>
              <Input
                id="designation"
                value={form.designation}
                onChange={(event) => setForm({ ...form, designation: event.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="doj">Date of joining</Label>
              <Input
                id="doj"
                type="date"
                value={form.date_of_joining}
                onChange={(event) => setForm({ ...form, date_of_joining: event.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="monthly">Monthly salary</Label>
              <Input
                id="monthly"
                type="number"
                min="0"
                step="1"
                value={form.monthly_salary}
                onChange={(event) => setForm({ ...form, monthly_salary: event.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="daily">Daily salary</Label>
              <Input
                id="daily"
                type="number"
                min="0"
                step="1"
                value={form.daily_salary}
                onChange={(event) => setForm({ ...form, daily_salary: event.target.value })}
              />
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {editing ? "Save changes" : "Add employee"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={loginFor !== null} onOpenChange={(next) => !next && setLoginFor(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Portal login</DialogTitle>
            <DialogDescription>
              Set the email and password {loginFor?.name} will use to view their own attendance and
              salary.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              saveLogin.mutate();
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="loginEmail">Email</Label>
              <Input
                id="loginEmail"
                type="email"
                required
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="loginPassword">Password</Label>
              <Input
                id="loginPassword"
                type="text"
                required
                minLength={6}
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                placeholder="At least 6 characters"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setLoginFor(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveLogin.isPending}>
                Save login
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
