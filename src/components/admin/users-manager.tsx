"use client";

import React, { useState, useTransition } from "react";
import { Shield, Loader2 } from "lucide-react";
import { assignUserRoleAction } from "@/app/admin/actions";
import type { Profile, RoleRecord } from "@/types/database";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface UserWithRoles extends Profile {
  assignedRoles: string[];
}

export function UsersManager({
  users,
  roles,
}: {
  users: UserWithRoles[];
  roles: RoleRecord[];
}) {
  const [selectedRoles, setSelectedRoles] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onAssign = (profileId: string) => {
    const roleId = selectedRoles[profileId] || roles[0]?.id;
    if (!roleId) return;
    startTransition(async () => {
      const res = await assignUserRoleAction(profileId, roleId);
      setFeedback(res);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">User & Role Management</h1>
        <p className="text-sm text-ink-muted">
          Super Admin control over officer roles (Super Admin, President, General Secretary,
          Treasurer, Content Manager, Member).
        </p>
      </div>

      {feedback ? (
        <div className={`rounded-xl border px-4 py-3 text-sm ${feedback.ok ? "border-success/30 bg-success/10 text-success" : "border-danger/30 bg-danger/10 text-danger"}`}>
          {feedback.message}
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div tabIndex={0} role="region" aria-label="Users and roles" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">User Profile</th>
                <th className="px-4 py-3">Assigned Roles</th>
                <th className="px-4 py-3">Grant Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-10 text-center text-ink-muted">
                    No registered user profiles yet.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{u.full_name}</div>
                      <div className="font-mono text-xs text-ink-muted">{u.id}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {u.assignedRoles.length === 0 ? (
                          <Badge>public_visitor</Badge>
                        ) : (
                          u.assignedRoles.map((r) => (
                            <Badge key={r} variant="primary">
                              <Shield className="h-3 w-3" />
                              {r}
                            </Badge>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Select
                          value={selectedRoles[u.id] || roles[0]?.id || ""}
                          onChange={(e) =>
                            setSelectedRoles({ ...selectedRoles, [u.id]: e.target.value })
                          }
                          className="h-9 max-w-[200px]"
                        >
                          {roles.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name_en}
                            </option>
                          ))}
                        </Select>
                        <Button
                          size="sm"
                          disabled={isPending}
                          onClick={() => onAssign(u.id)}
                        >
                          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Assign"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
