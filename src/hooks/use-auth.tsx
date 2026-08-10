import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { AppRole, Employee } from "@/lib/database.types";
import { getSupabase } from "@/lib/supabase";

interface AuthState {
  loading: boolean;
  session: Session | null;
  role: AppRole | null;
  employee: Employee | null;
  isOwner: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);

  const loadProfile = useCallback(async (current: Session | null) => {
    if (!current) {
      setRole(null);
      setEmployee(null);
      return;
    }
    const supabase = getSupabase();
    const [{ data: roles }, { data: emp }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", current.user.id),
      supabase.from("employees").select("*").eq("user_id", current.user.id).maybeSingle(),
    ]);
    const roleList = (roles ?? []).map((r: { role: AppRole }) => r.role);
    setRole(roleList.includes("owner") ? "owner" : roleList.includes("employee") ? "employee" : null);
    setEmployee((emp as Employee | null) ?? null);
  }, []);

  const refresh = useCallback(async () => {
    const supabase = getSupabase();
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    await loadProfile(data.session);
  }, [loadProfile]);

  useEffect(() => {
    let active = true;
    const supabase = getSupabase();

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      if (!active) return;
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setSession(next);
      void loadProfile(next);
    });

    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setSession(data.session);
      await loadProfile(data.session);
      if (active) setLoading(false);
    })();

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await getSupabase().auth.signOut();
    setSession(null);
    setRole(null);
    setEmployee(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      session,
      role,
      employee,
      isOwner: role === "owner",
      refresh,
      signOut,
    }),
    [loading, session, role, employee, refresh, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
