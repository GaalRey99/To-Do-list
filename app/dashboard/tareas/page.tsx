"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Notebook, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { TodoForm } from '@/components/TodoForm';
import { RoleRedirect, useUserRole } from "@/components/RoleRedirect";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type Todo = {
  _id: Id<"todos">;
  title: string;
  completed: boolean;
};

export default function DashboardPage() {
  const todos = useQuery(api.todos.getTodos);
  const toggleTodo = useMutation(api.todos.toggleTodo);
  const deleteTodo = useMutation(api.todos.deleteTodo);
  const { isAdmin } = useUserRole();
  const currentUser = useQuery(api.users.getCurrentUser);
  const searchParams = useSearchParams();
  const [showMessage, setShowMessage] = useState(false);

  // Detectar estado del pago
  const paymentSuccess = searchParams.get('success') === 'true';
  const paymentCanceled = searchParams.get('canceled') === 'true';

  useEffect(() => {
    if (paymentSuccess || paymentCanceled) {
      setShowMessage(true);
      // Ocultar mensaje después de 5 segundos
      const timer = setTimeout(() => setShowMessage(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [paymentSuccess, paymentCanceled]);

  return (
    <RoleRedirect allowedRoles={["user", "admin"]}>
      <main className="min-h-screen bg-blue-200 flex items-center justify-center p-4">
        {/* Mensajes de estado de pago */}
        {showMessage && paymentSuccess && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-slide-in">
            <CheckCircle className="w-6 h-6" />
            <div>
              <p className="font-bold">¡Pago exitoso!</p>
              <p className="text-sm">Ahora tienes acceso a tareas ilimitadas 🎉</p>
            </div>
            <button onClick={() => setShowMessage(false)} className="ml-4 text-xl hover:text-gray-200">×</button>
          </div>
        )}

        {showMessage && paymentCanceled && (
          <div className="fixed top-4 right-4 bg-yellow-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-slide-in">
            <AlertCircle className="w-6 h-6" />
            <div>
              <p className="font-bold">Pago cancelado</p>
              <p className="text-sm">Puedes intentarlo de nuevo cuando quieras</p>
            </div>
            <button onClick={() => setShowMessage(false)} className="ml-4 text-xl hover:text-gray-200">×</button>
          </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Notebook className="w-6 h-6" />
              <h1 className="text-2xl font-bold">Mis tareas</h1>
              {currentUser?.isPremium && (
                <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                  PREMIUM
                </span>
              )}
            </div>
            <div className="flex gap-2 items-center">
              {isAdmin && (
                <a 
                  href="/dashboard/admin"
                  className="text-sm bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-500"
                >
                  Panel Admin
                </a>
              )}
              <UserButton/>
            </div>
          </div>

          <TodoForm />

          {/* Contador de tareas para usuarios gratuitos */}
          {!currentUser?.isPremium && ( 
            <div className="mt-3 text-center text-sm text-gray-600">
              {todos?.length || 0} /  tareas usadas
            </div>
          )}

          <ul className="mt-5 space-y-2">
            {todos?.map((todo: Todo) => (
              <li
                key={todo._id}
                className="flex items-center justify-between bg-red-50 px-3 py-2 rounded-lg"
              >
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo({ id: todo._id })}
                  />
                  <span
                    className={
                      todo.completed ? "line-through text-gray-400" : ""
                    }
                  >
                    {todo.title}
                  </span>
                </label>

                <button
                  onClick={() => deleteTodo({ id: todo._id })}
                  className="text-red-500"
                >
                  ✕
                </button>
              </li>
            ))}

            {todos?.length === 0 && (
              <p className="text-center text-gray-400">
                Aún no tienes tareas ✨
              </p>
            )}
          </ul>
        </div>
      </main>
    </RoleRedirect>
  );
}