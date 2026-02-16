"use client";

import { SignUp } from "@clerk/nextjs";
import PageCard from "@/components/PageCard";

export default function SignUpPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-100 to-indigo-200">
      <PageCard
        title="Crear cuenta"
        subtitle="Empieza a organizar tus tareas"
      >
        <SignUp />
      </PageCard>
    </main>
  );
}
