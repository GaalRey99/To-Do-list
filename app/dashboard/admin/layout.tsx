"use client";

import { RoleRedirect } from "@/components/RoleRedirect";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleRedirect allowedRoles={["admin"]}>
      {children}
    </RoleRedirect>
  );
}
