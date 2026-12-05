import { mutation, query, action, internalMutation, internalQuery } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { v } from "convex/values";
import bcrypt from "bcryptjs";
import { requireAdmin } from "./lib/requireAdmin";

// Queries

export const verifySession = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();

    if (!session) return null;
    if (session.expires_at < Date.now()) return null;

    const user = await ctx.db.get(session.admin_id);
    if (!user) return null;

    return {
      id: user._id,
      username: user.username,
      role: user.role,
    };
  },
});

export const getAdminByUsername = internalQuery({
  args: { username: v.string() },
  handler: async (ctx, { username }) => {
    return await ctx.db
      .query("admin_users")
      .withIndex("by_username", (q) => q.eq("username", username))
      .first();
  },
});

export const hasAnyAdmin = internalQuery({
  handler: async (ctx) => {
    const first = await ctx.db.query("admin_users").first();
    return first !== null;
  },
});

// Mutations

export const createSession = internalMutation({
  args: {
    admin_id: v.id("admin_users"),
    token: v.string(),
    expires_in_days: v.number(),
  },
  handler: async (ctx, { admin_id, token, expires_in_days }) => {
    const expires_at = Date.now() + expires_in_days * 24 * 60 * 60 * 1000;
    await ctx.db.insert("sessions", {
      token,
      admin_id,
      expires_at,
    });
  },
});

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();

    if (session) {
      await ctx.db.delete(session._id);
    }
  },
});

export const logActivity = internalMutation({
  args: {
    action: v.string(),
    entity: v.string(),
    entity_id: v.string(),
    admin_user: v.string(),
    detail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("activity_logs", args);
  },
});

export const recordLoginAttempt = internalMutation({
  args: {
    username: v.string(),
    ip: v.string(),
    successful: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("login_attempts", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

export const getRecentLoginAttempts = internalQuery({
  args: { ip: v.string(), username: v.string() },
  handler: async (ctx, { ip, username }) => {
    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;

    const byUsername = await ctx.db
      .query("login_attempts")
      .withIndex("by_username", (q) => q.eq("username", username))
      .filter((q) => q.gte(q.field("timestamp"), tenMinutesAgo))
      .collect();

    const failedUserCount = byUsername.filter((a) => !a.successful).length;

    if (!ip || ip === "client-ip") {
      return failedUserCount;
    }

    const byIp = await ctx.db
      .query("login_attempts")
      .withIndex("by_ip", (q) => q.eq("ip", ip))
      .filter((q) => q.gte(q.field("timestamp"), tenMinutesAgo))
      .collect();

    const failedIpCount = byIp.filter((a) => !a.successful).length;

    return Math.max(failedIpCount, failedUserCount);
  },
});

// Setup Initial Admin (Only succeeds when no admin users exist yet)
export const bootstrapAdmin = action({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }) => {
    const hasAdmins = await ctx.runQuery(internal.admin.hasAnyAdmin);
    if (hasAdmins) {
      throw new Error("Admin already initialized. Sign in as an owner to add users.");
    }

    const password_hash = await bcrypt.hash(password, 12);

    await ctx.runMutation(internal.admin.createAdminUser, {
      username,
      password_hash,
      role: "owner",
    });
  },
});

// Create additional admin user (requires active admin session)
export const createAdmin = action({
  args: {
    token: v.string(),
    username: v.string(),
    password: v.string(),
    role: v.union(v.literal("owner"), v.literal("manager"), v.literal("staff")),
  },
  handler: async (ctx, { token, username, password, role }) => {
    const caller = await ctx.runQuery(api.admin.verifySession, { token });
    if (!caller) throw new Error("Not authenticated");

    const existing = await ctx.runQuery(internal.admin.getAdminByUsername, {
      username,
    });
    if (existing) throw new Error("Username already exists");

    const password_hash = await bcrypt.hash(password, 12);
    await ctx.runMutation(internal.admin.createAdminUser, {
      username,
      password_hash,
      role,
    });
  },
});

export const createAdminUser = internalMutation({
  args: { username: v.string(), password_hash: v.string(), role: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.insert("admin_users", {
      username: args.username,
      password_hash: args.password_hash,
      role: args.role,
    });
  },
});

export const login = action({
  args: { username: v.string(), password: v.string(), ip: v.string() },
  handler: async (ctx, { username, password, ip }) => {
    // Check rate limit first
    const failedAttempts = await ctx.runQuery(internal.admin.getRecentLoginAttempts, {
      ip,
      username,
    });
    if (failedAttempts >= 5) {
      throw new Error("Too many failed login attempts. Please try again later.");
    }

    const admin = await ctx.runQuery(internal.admin.getAdminByUsername, {
      username,
    });
    if (!admin) {
      await ctx.runMutation(internal.admin.recordLoginAttempt, {
        username,
        ip,
        successful: false,
      });
      throw new Error("Invalid username or password");
    }

    const isValid = await bcrypt.compare(password, admin.password_hash);
    if (!isValid) {
      await ctx.runMutation(internal.admin.recordLoginAttempt, {
        username,
        ip,
        successful: false,
      });
      throw new Error("Invalid username or password");
    }

    // Success! Record attempt
    await ctx.runMutation(internal.admin.recordLoginAttempt, {
      username,
      ip,
      successful: true,
    });

    // Generate session token
    const token = crypto.randomUUID();
    await ctx.runMutation(internal.admin.createSession, {
      admin_id: admin._id,
      token,
      expires_in_days: 7, // 1 week session
    });

    return token;
  },
});

export const listAdmins = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const admins = await ctx.db.query("admin_users").collect();
    return admins.map(({ password_hash: _ph, ...safe }) => safe);
  },
});

export const deleteAdmin = mutation({
  args: { token: v.string(), id: v.id("admin_users") },
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    // Prevent deleting the last owner
    const allAdmins = await ctx.db.query("admin_users").collect();
    const target = await ctx.db.get(id);
    if (!target) throw new Error("Admin not found");

    if (target.role === "owner") {
      const owners = allAdmins.filter((a) => a.role === "owner");
      if (owners.length <= 1) {
        throw new Error("Cannot delete the last owner");
      }
    }

    await ctx.db.delete(id);
  },
});

export const changePassword = action({
  args: { token: v.string(), id: v.id("admin_users"), new_password: v.string() },
  handler: async (ctx, { token, id, new_password }) => {
    const caller = await ctx.runQuery(api.admin.verifySession, { token });
    if (!caller) throw new Error("Not authenticated");

    const password_hash = await bcrypt.hash(new_password, 12);
    await ctx.runMutation(internal.admin.updateAdminPassword, {
      id,
      password_hash,
    });
  },
});

export const updateAdminPassword = internalMutation({
  args: { id: v.id("admin_users"), password_hash: v.string() },
  handler: async (ctx, { id, password_hash }) => {
    await ctx.db.patch(id, { password_hash });
  },
});

export const exportDatabaseBackup = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const cars = await ctx.db.query("cars").collect();
    const carImages = await ctx.db.query("car_images").collect();
    const enquiries = await ctx.db.query("enquiries").collect();
    const bookings = await ctx.db.query("bookings").collect();
    const settings = await ctx.db.query("site_settings").collect();
    const faqs = await ctx.db.query("faqs").collect();
    const testimonials = await ctx.db.query("testimonials").collect();

    return {
      exportedAt: new Date().toISOString(),
      cars,
      carImages,
      enquiries,
      bookings,
      settings,
      faqs,
      testimonials,
    };
  },
});
