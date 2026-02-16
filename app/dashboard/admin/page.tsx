"use client";

import { UserButton } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import type { Id } from "@/convex/_generated/dataModel";

export default function AdminPage() {
  const users = useQuery(api.users.getAllUsers);
  const todos = useQuery(api.todos.getAllTodos);
  const deleteUser = useMutation(api.users.deleteUser);
  const createTodo = useMutation(api.todos.createTodo);
  const initializeIsPremium = useMutation(api.users.initializeIsPremium);
  
  // ⬇️ NUEVAS LÍNEAS
  const updateTaskLimit = useMutation(api.users.updateTaskLimit);
  const currentLimit = useQuery(api.users.getTaskLimit);
  
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);

  const handleDeleteUser = async (userId: Id<"users">) => {
    if (confirm("¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer.")) {
      try {
        await deleteUser({ userId });
      } catch (error: any) {
        alert(error.message);
      }
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setIsCreatingTask(true);
    try {
      await createTodo({ title: newTaskTitle });
      setNewTaskTitle("");
      setShowTaskModal(false);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsCreatingTask(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Panel de Administrador</h1>
          <div className="flex gap-4 items-center">
            {/* ⬇️ NUEVO BOTÓN DE LÍMITE */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border">
              <span className="text-sm font-semibold">Límite actual: {currentLimit || 5}</span>
              <button
                onClick={() => updateTaskLimit({ limit: 10 })}
                className="text-xs bg-orange-600 text-white px-2 py-1 rounded hover:bg-orange-700"
              >
                Cambiar a 10
              </button>
              <button
                onClick={() => updateTaskLimit({ limit: 5 })}
                className="text-xs bg-gray-600 text-white px-2 py-1 rounded hover:bg-gray-700"
              >
                Volver a 5
              </button>
            </div>
            
            <button
              onClick={() => setShowTaskModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-semibold"
            >
              + Nueva Tarea
            </button>
            <a 
              href="/dashboard/tareas" 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Mis Tareas
            </a>
            <UserButton />
          </div>
        </div>

        {/* Modal para crear tarea */}
        {showTaskModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Crear Nueva Tarea</h2>
                <button
                  onClick={() => setShowTaskModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleCreateTask}>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Título de la tarea..."
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 mb-4"
                  autoFocus
                  required
                />
                
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(false)}
                    className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingTask}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {isCreatingTask ? "Creando..." : "Crear"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        
        {/* Estadísticas */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Estadísticas</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold">Usuarios Totales</h3>
              <p className="text-2xl font-bold">{users?.length || 0}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold">Admins</h3>
              <p className="text-2xl font-bold">
                {users?.filter(u => u.role === "admin").length || 0}
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold">Users</h3>
              <p className="text-2xl font-bold">
                {users?.filter(u => u.role === "user").length || 0}
              </p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="font-semibold">Tareas Totales</h3>
              <p className="text-2xl font-bold">{todos?.length || 0}</p>
            </div>
          </div>
        </div>

        {/* Tabla de Usuarios */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Usuarios Registrados</h2>
          
          {users === undefined ? (
            <p className="text-gray-500">Cargando usuarios...</p>
          ) : users.length === 0 ? (
            <p className="text-gray-500">No hay usuarios registrados</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Nombre</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Rol</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Registrado</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Eliminar usuario</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{user.name || "Sin nombre"}</td>
                      <td className="px-4 py-3 text-sm">{user.email}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          user.role === "admin" 
                            ? "bg-red-100 text-red-800" 
                            : "bg-blue-100 text-blue-800"
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          className="text-red-600 hover:text-red-800 font-semibold"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Tabla de Todas las Tareas */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Todas las Tareas</h2>
          
          {todos === undefined ? (
            <p className="text-gray-500">Cargando tareas...</p>
          ) : todos.length === 0 ? (
            <p className="text-gray-500">No hay tareas creadas</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Tarea</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Usuario</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {todos.map((todo) => (
                    <tr key={todo._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{todo.title}</td>
                      <td className="px-4 py-3 text-sm">
                        {todo.userName}
                        <span className="text-gray-400 text-xs block">
                          {todo.userEmail}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          todo.completed 
                            ? "bg-green-100 text-green-800" 
                            : "bg-yellow-100 text-yellow-800"
                        }`}>
                          {todo.completed ? "Completada" : "Pendiente"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}