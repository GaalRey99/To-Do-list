import { UserIdentity } from "convex/server";

type PublicMetadata = {
  role?: "user" | "admin";
};

export function assertAuthenticated(
  identity: UserIdentity | null
): string {
  if (!identity?.userId) {
    throw new Error("No autenticado");
  }

  return String(identity.userId);
}

export function assertAdmin(
  identity: UserIdentity | null
): string {
  if (!identity?.userId) {
    throw new Error("No autenticado");
  }

  const metadata = identity.publicMetadata as PublicMetadata | undefined;

  if (metadata?.role !== "admin") {
    throw new Error("No autorizado");
  }

  return String(identity.userId);
}
