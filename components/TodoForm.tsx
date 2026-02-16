"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import { getSystemMessages } from "@/lib/sanity/queries";

export function TodoForm() {
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<any>(null);
  const createTodo = useMutation(api.todos.createTodo);

  useEffect(() => {
    // Cargar mensajes de Sanity
    getSystemMessages().then(setMessages);
  }, []);

  const handleUpgrade = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
      });

      const data = await response.json();
      
      if (!data.url) {
        alert(messages?.errorGenericMessage || "Error al crear sesión de pago");
        setIsLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch (error) {
      console.error("Error al procesar el pago:", error);
      alert(messages?.errorGenericMessage || "Hubo un error al procesar el pago");
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) return;

    try {
      await createTodo({ title });
      setTitle("");
    } catch (error: any) {
      console.log("Error completo:", error);
      
      const errorMessage = error?.data?.message || error?.message || "";
      
      if (errorMessage.includes("LIMIT_REACHED")) {
        const limitMessage = messages?.limitReachedMessage || 
          "Has alcanzado el límite de tareas del plan gratuito. ¿Quieres actualizar a Premium para crear tareas ilimitadas?";
        
        const wantsUpgrade = confirm(limitMessage);
        
        if (wantsUpgrade) {
          await handleUpgrade();
        }
      } else {
        alert(messages?.errorGenericMessage || errorMessage || "Error al crear tarea");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nueva tarea..."
        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={isLoading}
        className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
      >
        {isLoading ? "..." : "Agregar"}
      </button>
    </form>
  );
}