"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export function TodoList() {
  const todos = useQuery(api.todos.getTodos);
  const toggleTodo = useMutation(api.todos.toggleTodo);
  const deleteTodo = useMutation(api.todos.deleteTodo);

  if (todos === undefined) {
    return <p className="text-center">Cargando tareas...</p>;
  }

  if (todos.length === 0) {
    return (
      <p className="text-center text-gray-400 mt-4">
        No hay tareas aún ✨
      </p>
    );
  }

  return (
    <ul className="mt-5 space-y-2">
      {todos.map((todo) => (
        <li
          key={todo._id}
          className="flex items-center justify-between bg-blue-50 px-3 py-2 rounded-lg"
        >
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo({ id: todo._id })}
              className="accent-blue-500"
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
            className="text-red-500 hover:text-red-700"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
