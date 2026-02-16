"use client";

import { SignIn } from "@clerk/nextjs";
import PageCard from "@/components/PageCard";

export default function SignInPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-100 to-indigo-200">
      <PageCard
        title="Bienvenido"
        subtitle="Inicia sesión para continuar"
      >
        <SignIn />
      </PageCard>
    </main>
  );
}
