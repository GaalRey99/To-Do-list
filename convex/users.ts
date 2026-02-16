import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const upsertUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    const clerkUserId = String(identity.subject);

    // Buscar si el usuario ya existe por clerkUserId
    let existingUser = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) =>
      q.eq("clerkUserId", clerkUserId)
    )
    .first();
  
  // Si no existe por clerkUserId, buscar por email (por si hay duplicados)
  if (!existingUser && identity.email) {
    const allUsers = await ctx.db.query("users").collect();
    const userByEmail = allUsers.find(u => u.email === identity.email);
    
    // Si encontramos uno con el mismo email, actualizar su clerkUserId
    if (userByEmail) {
      await ctx.db.patch(userByEmail._id, {
        clerkUserId: clerkUserId,
      });
      existingUser = userByEmail;
    }
  }
  
  if (existingUser) {
    return existingUser;
  }

    // Crear usuario en Convex si no existe
    const userId = await ctx.db.insert("users", {
      clerkUserId,
      role: "user",
      email: identity.email ?? "",
      name: identity.name ?? "",
      createdAt: Date.now(),
      isPremium: false,
      subscriptionStatus: "none",
    });

    return await ctx.db.get(userId);
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      return null;
    }

    const clerkUserId = String(identity.subject);

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", clerkUserId))
      .first();

    return user;
  },
});

export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    // Verificar que quien consulta sea admin
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", String(identity.subject)))
      .first();

    if (currentUser?.role !== "admin") {
      throw new Error("Solo admins pueden ver todos los usuarios");
    }

    // Obtener todos los usuarios 
    const users = await ctx.db.query("users").collect();
    
    return users;
  },
});

export const deleteUser = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("No autenticado");
    }

    // Verificar que quien elimina sea admin
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", String(identity.subject)))
      .first();

    if (currentUser?.role !== "admin") {
      throw new Error("Solo admins pueden eliminar usuarios");
    }

    // No permitir que se elimine a sí mismo
    if (currentUser._id === args.userId) {
      throw new Error("No puedes eliminarte a ti mismo");
    }

    await ctx.db.delete(args.userId);
  },
});

export const updateSubscriptionStatus = mutation({
  args: {
    clerkUserId: v.string(),
    isPremium: v.boolean(),
    stripeCustomerId: v.optional(v.string()),
    stripeSubscriptionId: v.optional(v.string()),
    subscriptionStatus: v.optional(v.string()),
  },
  async handler(ctx, args) {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkUserId", args.clerkUserId)
      )
      .first();
    
    if (!user) {
      throw new Error("Usuario no encontrado");
    }
    
    await ctx.db.patch(user._id, {
      isPremium: args.isPremium,
      stripeCustomerId: args.stripeCustomerId,
      stripeSubscriptionId: args.stripeSubscriptionId,
      subscriptionStatus: args.subscriptionStatus,
    });
  },
});

export const initializeIsPremium = mutation({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    
    for (const user of users) {
      if (user.isPremium === undefined) {
        await ctx.db.patch(user._id, {
          isPremium: false,
          subscriptionStatus: "none",
        });
      }
    }
    
    return { updated: users.length };
  },
});
export const updateTaskLimit = mutation({
  args: {
    limit: v.number(),
  },
  handler: async (ctx, args) => {
    // Buscar si ya existe el setting
    const setting = await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", "taskLimit"))
      .first();

    if (setting) {
      // Actualizar
      await ctx.db.patch(setting._id, { value: args.limit });
    } else {
      // Crear
      await ctx.db.insert("settings", {
        key: "taskLimit",
        value: args.limit,
      });
    }
    
    console.log("Límite actualizado a:", args.limit);
  },
});

// Función para obtener el límite actual
export const getTaskLimit = query({
  args: {},
  handler: async (ctx) => {
    const setting = await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", "taskLimit"))
      .first();

    return (setting?.value as number) || 5; // Default: 5
  },
});