import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const createLoginSchema = z.object({
  accessToken: z.string().min(10),
  employeeId: z.string().uuid(),
  email: z.string().email(),
  password: z.string().min(6).max(72),
});

const deleteLoginSchema = z.object({
  accessToken: z.string().min(10),
  employeeId: z.string().uuid(),
});

/** Owner-only: create (or reset) an employee's login and link it to their record. */
export const createEmployeeLogin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => createLoginSchema.parse(input))
  .handler(async ({ data }) => {
    const { requireOwner, makeAdminClient } = await import("./supabase-admin.server");
    await requireOwner(data.accessToken);
    const admin = makeAdminClient();

    const { data: employee, error: empError } = await admin
      .from("employees")
      .select("id, user_id")
      .eq("id", data.employeeId)
      .maybeSingle();
    if (empError || !employee) throw new Error("Employee not found");

    let userId = employee.user_id;

    if (userId) {
      const { error } = await admin.auth.admin.updateUserById(userId, {
        email: data.email,
        password: data.password,
        email_confirm: true,
      });
      if (error) throw new Error(error.message);
    } else {
      const { data: created, error } = await admin.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true,
      });
      if (error || !created.user) throw new Error(error?.message ?? "Could not create login");
      userId = created.user.id;
    }

    const { error: linkError } = await admin
      .from("employees")
      .update({ user_id: userId, email: data.email })
      .eq("id", data.employeeId);
    if (linkError) throw new Error(linkError.message);

    await admin.from("user_roles").upsert(
      { user_id: userId, role: "employee" },
      { onConflict: "user_id,role" },
    );

    return { ok: true, userId };
  });

/** Owner-only: remove an employee's login (their records stay intact). */
export const removeEmployeeLogin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => deleteLoginSchema.parse(input))
  .handler(async ({ data }) => {
    const { requireOwner, makeAdminClient } = await import("./supabase-admin.server");
    await requireOwner(data.accessToken);
    const admin = makeAdminClient();

    const { data: employee } = await admin
      .from("employees")
      .select("id, user_id")
      .eq("id", data.employeeId)
      .maybeSingle();
    if (!employee?.user_id) return { ok: true };

    await admin.from("employees").update({ user_id: null }).eq("id", data.employeeId);
    await admin.auth.admin.deleteUser(employee.user_id);
    return { ok: true };
  });
