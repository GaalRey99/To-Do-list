"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface RoleRedirectProps {
  children: React.ReactNode;
  allowedRoles?: string[]; // ["admin", "user"]
  redirectTo?: string;
}

export function RoleRedirect({ 
  children, 
  allowedRoles = ["user"], 
  redirectTo 
}: RoleRedirectProps) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  
  // Obtener el usuario desde Convex
  const convexUser = useQuery(api.users.getCurrentUser);

  useEffect(() => {
    if (!isLoaded) return;

    // Si no hay usuario en Clerk, redirigir al sign-in
    if (!user) {
      router.push("/sign-in");
      return;
    }

    // Esperar a que Convex cargue el usuario
    if (convexUser === undefined) return;

    // Si no existe en Convex, esperar
    if (!convexUser) return;

    // Obtener el rol del usuario desde Convex
    const userRole = convexUser.role || "user";

    // Si tiene roles permitidos y el usuario no tiene uno de ellos
    if (allowedRoles && !allowedRoles.includes(userRole)) {
      // Redirigir según el rol
      const destination = redirectTo || (userRole === "admin" ? "/dashboard/admin" : "/dashboard/tareas");
      router.push(destination);
      return;
    }
  }, [user, isLoaded, convexUser, allowedRoles, redirectTo, router]);

  // Mostrar loading mientras carga
  if (!isLoaded || convexUser === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // Si no hay usuario, no mostrar nada (ya está redirigiendo)
  if (!user || !convexUser) {
    return null;
  }

  const userRole = convexUser.role || "user";

  // Si el rol no está permitido, no mostrar nada (ya está redirigiendo)
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return null;
  }

  return <>{children}</>;
}

// Hook personalizado para obtener el rol del usuario desde Convex
export function useUserRole() {
  const convexUser = useQuery(api.users.getCurrentUser);
  
  return {
    role: convexUser?.role || "user",
    isAdmin: convexUser?.role === "admin",
    isUser: convexUser?.role === "user" || !convexUser?.role,
    isLoaded: convexUser !== undefined,
  };
}
