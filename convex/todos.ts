import { query, mutation } from "./_generated/server";
import { v } from "convex/values";


export const getTodos = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    const clerkUserId = String(identity.subject);

    return ctx.db
      .query("todos")
      .withIndex("by_user", (q) =>
        q.eq("userId", clerkUserId)
      )
      .collect();
  },
});


export const createTodo = mutation({
  args: {
    title: v.string(),
  },
  handler: async (ctx, { title }) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    const clerkUserId = String(identity.subject);

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkUserId", clerkUserId)
      )
      .first();

    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    console.log("Usuario:", { 
      name: user.name, 
      isPremium: user.isPremium,
      role: user.role 
    });

    const userTodos = await ctx.db
      .query("todos")
      .withIndex("by_user", (q) => q.eq("userId", clerkUserId))
      .collect();

    console.log("Cantidad de tareas:", userTodos.length);

    // ⬇️ OBTENER LÍMITE DINÁMICO DESDE SETTINGS
    const limitSetting = await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", "taskLimit"))
      .first();

    const TASK_LIMIT = (limitSetting?.value as number) || 5;
    console.log("Límite actual:", TASK_LIMIT);

    if (user.role !== "admin" && !user.isPremium && userTodos.length >= TASK_LIMIT) {
      throw new Error("LIMIT_REACHED");
    }

    await ctx.db.insert("todos", {
      title,
      completed: false,
      userId: clerkUserId,
      createdAt: Date.now(),
    });
  },
});


export const toggleTodo = mutation({
  args: {
    id: v.id("todos"),
  },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    const clerkUserId = String(identity.subject);

    const todo = await ctx.db.get(id);
    if (!todo) {
      throw new Error("No existe");
    }

    if (todo.userId !== clerkUserId) {
      throw new Error("No autorizado");
    }

    await ctx.db.patch(id, {
      completed: !todo.completed,
      updatedAt: Date.now(),
    });
  },
});


export const deleteTodo = mutation({
  args: {
    id: v.id("todos"),
  },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    const clerkUserId = String(identity.subject);

    const todo = await ctx.db.get(id);
    if (!todo) {
      throw new Error("No existe");
    }

    if (todo.userId !== clerkUserId) {
      throw new Error("No autorizado");
    }

    await ctx.db.delete(id);
  },
});


export const getAllTodos = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    const clerkUserId = String(identity.subject);

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", clerkUserId))
      .first();

    if (user?.role !== "admin") {
      throw new Error("Solo admins pueden ver todas las tareas");
    }

    const todos = await ctx.db.query("todos").collect();
    
    // Obtener información del usuario para cada tarea
    const todosWithUser = await Promise.all(
      todos.map(async (todo) => {
        const todoUser = await ctx.db
          .query("users")
          .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", todo.userId))
          .first();
        
        return {
          ...todo,
          userName: todoUser?.name || "Usuario eliminado",
          userEmail: todoUser?.email || "",
        };
      })
    );

    return todosWithUser;
  },
});