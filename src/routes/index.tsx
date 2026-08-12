import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BrandFooter, Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { BRAND } from "@/lib/branding";
import { getSupabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Login — Shree Krushn Enterprises Attendance & Salary" },
      {
        name: "description",
        content:
          "Secure login for Shree Krushn Enterprises. Owners manage employees, attendance and salary; employees view their own records.",
      },
      { property: "og:title", content: "Shree Krushn Enterprises — Staff Login" },
      {
        property: "og:description",
        content: "Attendance and salary portal for Shree Krushn Enterprises.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { session, role, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading || !session) return;
    void navigate({ to: role === "owner" ? "/dashboard" : "/me", replace: true });
  }, [loading, session, role, navigate]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const supabase = getSupabase();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      // First ever user becomes the owner; afterwards this is a no-op.
      await supabase.rpc("claim_owner");
      await refresh();
      toast.success("Signed in");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex justify-center">
              <Logo size={112} className="scale-[1.06]" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold text-foreground">
              {BRAND.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{BRAND.tagline}</p>
          </div>

          <div className="card-elevated p-6 sm:p-7">
            <h2 className="font-display text-lg font-semibold text-foreground">Sign in</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Use the email and password provided by the owner.
            </p>

            <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
              <div className="grid gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <Button type="submit" disabled={busy} className="mt-1 h-11 w-full text-base">
                {busy && <Loader2 className="mr-2 size-4 animate-spin" />}
                Sign in
              </Button>
            </form>
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Phone className="size-3.5" />
            {BRAND.phones.join(" / ")}
          </p>
        </div>
      </div>
      <BrandFooter />
    </div>
  );
}
