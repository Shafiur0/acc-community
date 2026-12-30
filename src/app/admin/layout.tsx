import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { isServerSupabaseConfigured } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isServerSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page p-6">
        <Card className="max-w-lg p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/15 text-warning">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-ink">
            Supabase Configuration Required
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            To use the protected ACC Community Admin Dashboard, configure your Supabase project
            credentials in <code>.env.local</code>, run the SQL migrations in{" "}
            <code>supabase/migrations/</code>, and sign in with an authorized officer account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild variant="primary">
              <Link href="/">Return to Public Website</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const ctx = await getCurrentUserContext();
  if (!ctx) {
    redirect("/auth/login");
  }

  if (!hasPermission(ctx.roles, "admin:access")) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page p-6">
        <Card className="max-w-md p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-danger" />
          <h1 className="mt-4 text-xl font-bold text-ink">Access Restricted</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Your account ({ctx.email}) does not currently hold an administrative role. Ask a
            Super Admin to assign your officer role in Users & Roles.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/">Public Site</Link>
            </Button>
            <form action="/auth/logout" method="POST">
              <Button type="submit" variant="primary">
                Sign Out
              </Button>
            </form>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <AdminShell
      userEmail={ctx.email}
      userName={ctx.profile?.full_name || ctx.email}
      roles={ctx.roles}
      primaryRole={ctx.primaryRole}
    >
      {children}
    </AdminShell>
  );
}
