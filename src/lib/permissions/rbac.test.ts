import { describe, expect, it } from "vitest";
import { hasPermission, getPrimaryRole } from "@/lib/permissions/rbac";

describe("Role-Based Access Control (RBAC)", () => {
  it("restricts user management strictly to super_admin", () => {
    expect(hasPermission(["super_admin"], "users:manage")).toBe(true);
    expect(hasPermission(["president"], "users:manage")).toBe(false);
    expect(hasPermission(["treasurer"], "users:manage")).toBe(false);
  });

  it("allows treasurer to write finance and president to co-approve high-value expenses", () => {
    expect(hasPermission(["treasurer"], "finance:write")).toBe(true);
    expect(hasPermission(["treasurer"], "finance:approve_high_value")).toBe(true);
    expect(hasPermission(["president"], "finance:approve_high_value")).toBe(true);
    expect(hasPermission(["president"], "finance:write")).toBe(false);
    expect(hasPermission(["content_manager"], "finance:read")).toBe(false);
  });

  it("blocks members and public visitors from admin portal access", () => {
    expect(hasPermission(["member"], "admin:access")).toBe(false);
    expect(hasPermission(["public_visitor"], "admin:access")).toBe(false);
    expect(hasPermission([], "admin:access")).toBe(false);
  });

  it("resolves highest-priority primary role", () => {
    expect(getPrimaryRole(["member", "treasurer"])).toBe("treasurer");
    expect(getPrimaryRole(["content_manager", "super_admin"])).toBe("super_admin");
  });
});
