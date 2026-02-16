"use client";
import { useEffect, useState } from "react";
import { useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
 
export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const getOrCreateUser = useMutation(api.users.upsertUser)// para crear el usuario en convex (la función que manda llamar)
    const [userReady, setUserReady] = useState(false);
 
    
    useEffect(() => {
        if (isAuthenticated && !userReady) {
            getOrCreateUser()
                .then(() => setUserReady(true))
                .catch(console.error);
        }
    }, [isAuthenticated, userReady, getOrCreateUser]);
 
 
    if (isLoading || (isAuthenticated && !userReady)) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-gray-500">Cargando...</div>
            </div>
        );
    }
 
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
    
            {children}
        </div>
    );
}