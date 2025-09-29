var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import dotenv2 from "dotenv";
import express3 from "express";
import { sql } from "drizzle-orm";

// server/db.ts
import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  alertRelations: () => alertRelations,
  alerts: () => alerts,
  allCopyPurposesConfig: () => allCopyPurposesConfig,
  budgetRelations: () => budgetRelations,
  budgets: () => budgets,
  campaignRelations: () => campaignRelations,
  campaignStatusEnum: () => campaignStatusEnum,
  campaigns: () => campaigns,
  chatMessageRelations: () => chatMessageRelations,
  chatMessages: () => chatMessages,
  chatSenderEnum: () => chatSenderEnum,
  chatSessionRelations: () => chatSessionRelations,
  chatSessions: () => chatSessions,
  copies: () => copies,
  copyRelations: () => copyRelations,
  creativeRelations: () => creativeRelations,
  creatives: () => creatives,
  flowRelations: () => flowRelations,
  flowStatusEnum: () => flowStatusEnum,
  flows: () => flows,
  funnelRelations: () => funnelRelations,
  funnelStageRelations: () => funnelStageRelations,
  funnelStages: () => funnelStages,
  funnels: () => funnels,
  insertAlertSchema: () => insertAlertSchema,
  insertBudgetSchema: () => insertBudgetSchema,
  insertCampaignSchema: () => insertCampaignSchema,
  insertChatMessageSchema: () => insertChatMessageSchema,
  insertChatSessionSchema: () => insertChatSessionSchema,
  insertCopySchema: () => insertCopySchema,
  insertCreativeSchema: () => insertCreativeSchema,
  insertFlowSchema: () => insertFlowSchema,
  insertFunnelSchema: () => insertFunnelSchema,
  insertFunnelStageSchema: () => insertFunnelStageSchema,
  insertIntegrationSchema: () => insertIntegrationSchema,
  insertLandingPageSchema: () => insertLandingPageSchema,
  insertMetricSchema: () => insertMetricSchema,
  insertUserSchema: () => insertUserSchema,
  insertWhatsappMessageSchema: () => insertWhatsappMessageSchema,
  integrationPlatformEnum: () => integrationPlatformEnum,
  integrationRelations: () => integrationRelations,
  integrations: () => integrations,
  landingPageRelations: () => landingPageRelations,
  landingPages: () => landingPages,
  launchPhaseEnum: () => launchPhaseEnum,
  metricRelations: () => metricRelations,
  metrics: () => metrics,
  userRelations: () => userRelations,
  users: () => users,
  whatsappMessageRelations: () => whatsappMessageRelations,
  whatsappMessages: () => whatsappMessages
});
import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb, varchar, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
var campaignStatusEnum = pgEnum("campaign_status", ["active", "paused", "completed", "draft"]);
var chatSenderEnum = pgEnum("chat_sender", ["user", "agent"]);
var launchPhaseEnum = pgEnum("launch_phase", ["pre_launch", "launch", "post_launch"]);
var flowStatusEnum = pgEnum("flow_status", ["active", "inactive", "draft"]);
var integrationPlatformEnum = pgEnum("integration_platform", ["shopify", "hotmart", "meta", "google"]);
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password"),
  googleId: text("google_id").unique(),
  // ✅ CORREÇÃO: Coluna adicionada para o ID único do Google
  googleAccessToken: text("google_access_token"),
  googleRefreshToken: text("google_refresh_token"),
  googleTokenExpiry: timestamp("google_token_expiry", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
});
var campaigns = pgTable("campaigns", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), name: text("name").notNull(), description: text("description"), status: campaignStatusEnum("status").default("draft").notNull(), platforms: jsonb("platforms").$type().default([]).notNull(), objectives: jsonb("objectives").$type().default([]).notNull(), budget: decimal("budget", { precision: 10, scale: 2 }), dailyBudget: decimal("daily_budget", { precision: 10, scale: 2 }), startDate: timestamp("start_date", { withTimezone: true }), endDate: timestamp("end_date", { withTimezone: true }), targetAudience: text("target_audience"), industry: text("industry"), avgTicket: decimal("avg_ticket", { precision: 10, scale: 2 }), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var copies = pgTable("copies", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), campaignId: integer("campaign_id").references(() => campaigns.id, { onDelete: "set null" }), title: text("title").notNull(), content: text("content").notNull(), purposeKey: text("purpose_key").notNull(), launchPhase: launchPhaseEnum("launch_phase").notNull(), details: jsonb("details").$type().default({}).notNull(), baseInfo: jsonb("base_info").$type().default({}).notNull(), fullGeneratedResponse: jsonb("full_generated_response").$type().default({}).notNull(), platform: text("platform"), isFavorite: boolean("is_favorite").default(false).notNull(), tags: jsonb("tags").$type().default([]).notNull(), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), lastUpdatedAt: timestamp("last_updated_at", { withTimezone: true }).defaultNow().notNull() });
var creatives = pgTable("creatives", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), campaignId: integer("campaign_id").references(() => campaigns.id, { onDelete: "set null" }), name: text("name").notNull(), type: text("type", { enum: ["image", "video", "text", "carousel"] }).notNull(), fileUrl: text("file_url"), content: text("content"), status: text("status", { enum: ["approved", "pending", "rejected"] }).default("pending").notNull(), platforms: jsonb("platforms").$type().default([]).notNull(), thumbnailUrl: text("thumbnail_url"), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var metrics = pgTable("metrics", { id: serial("id").primaryKey(), campaignId: integer("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), date: timestamp("date", { withTimezone: true }).notNull(), impressions: integer("impressions").default(0).notNull(), clicks: integer("clicks").default(0).notNull(), conversions: integer("conversions").default(0).notNull(), cost: decimal("cost", { precision: 10, scale: 2 }).default("0").notNull(), revenue: decimal("revenue", { precision: 10, scale: 2 }).default("0").notNull(), leads: integer("leads").default(0).notNull(), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull() });
var whatsappMessages = pgTable("whatsapp_messages", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), contactNumber: text("contact_number").notNull(), contactName: text("contact_name"), message: text("message").notNull(), direction: text("direction", { enum: ["incoming", "outgoing"] }).notNull(), timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(), isRead: boolean("is_read").default(false).notNull() });
var alerts = pgTable("alerts", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), campaignId: integer("campaign_id").references(() => campaigns.id, { onDelete: "set null" }), type: text("type", { enum: ["budget", "performance", "approval", "system"] }).notNull(), title: text("title").notNull(), message: text("message").notNull(), isRead: boolean("is_read").default(false).notNull(), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull() });
var budgets = pgTable("budgets", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), campaignId: integer("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }), totalBudget: decimal("total_budget", { precision: 10, scale: 2 }).notNull(), spentAmount: decimal("spent_amount", { precision: 10, scale: 2 }).default("0").notNull(), period: text("period", { enum: ["daily", "weekly", "monthly", "total"] }).notNull(), startDate: timestamp("start_date", { withTimezone: true }).notNull(), endDate: timestamp("end_date", { withTimezone: true }), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull() });
var landingPages = pgTable("landing_pages", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), name: text("name").notNull(), studioProjectId: varchar("studio_project_id", { length: 255 }).unique(), slug: varchar("slug", { length: 255 }).notNull().unique(), description: text("description"), grapesJsData: jsonb("grapes_js_data"), status: text("status", { enum: ["draft", "published", "archived"] }).default("draft").notNull(), publicUrl: text("public_url"), publishedAt: timestamp("published_at", { withTimezone: true }), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var chatSessions = pgTable("chat_sessions", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), title: text("title").notNull().default("Nova Conversa"), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var chatMessages = pgTable("chat_messages", { id: serial("id").primaryKey(), sessionId: integer("session_id").notNull().references(() => chatSessions.id, { onDelete: "cascade" }), sender: chatSenderEnum("sender").notNull(), text: text("text").notNull(), attachmentUrl: text("attachment_url"), timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull() });
var funnels = pgTable("funnels", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), campaignId: integer("campaign_id").references(() => campaigns.id, { onDelete: "set null" }), name: text("name").notNull(), description: text("description"), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var funnelStages = pgTable("funnel_stages", { id: serial("id").primaryKey(), funnelId: integer("funnel_id").notNull().references(() => funnels.id, { onDelete: "cascade" }), name: text("name").notNull(), description: text("description"), order: integer("order").notNull().default(0), config: jsonb("config").$type().default({}), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var flows = pgTable("flows", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), campaignId: integer("campaign_id").references(() => campaigns.id, { onDelete: "set null" }), name: text("name").notNull(), status: flowStatusEnum("status").default("draft").notNull(), elements: jsonb("elements").$type().default({ "nodes": [], "edges": [] }).notNull(), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var integrations = pgTable("integrations", { id: serial("id").primaryKey(), userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), platform: integrationPlatformEnum("platform").notNull(), credentials: jsonb("credentials").$type().notNull(), metadata: jsonb("metadata").$type(), status: text("status", { enum: ["connected", "disconnected", "error"] }).default("disconnected").notNull(), lastSync: timestamp("last_sync", { withTimezone: true }), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull() });
var userRelations = relations(users, ({ many }) => ({ campaigns: many(campaigns), creatives: many(creatives), metrics: many(metrics), whatsappMessages: many(whatsappMessages), copies: many(copies), alerts: many(alerts), budgets: many(budgets), landingPages: many(landingPages), chatSessions: many(chatSessions), funnels: many(funnels), flows: many(flows), integrations: many(integrations) }));
var campaignRelations = relations(campaigns, ({ one, many }) => ({ user: one(users, { fields: [campaigns.userId], references: [users.id] }), creatives: many(creatives), metrics: many(metrics), copies: many(copies), alerts: many(alerts), budgets: many(budgets), funnels: many(funnels), flows: many(flows) }));
var creativeRelations = relations(creatives, ({ one }) => ({ user: one(users, { fields: [creatives.userId], references: [users.id] }), campaign: one(campaigns, { fields: [creatives.campaignId], references: [campaigns.id] }) }));
var metricRelations = relations(metrics, ({ one }) => ({ campaign: one(campaigns, { fields: [metrics.campaignId], references: [campaigns.id] }), user: one(users, { fields: [metrics.userId], references: [users.id] }) }));
var whatsappMessageRelations = relations(whatsappMessages, ({ one }) => ({ user: one(users, { fields: [whatsappMessages.userId], references: [users.id] }) }));
var copyRelations = relations(copies, ({ one }) => ({ user: one(users, { fields: [copies.userId], references: [users.id] }), campaign: one(campaigns, { fields: [copies.campaignId], references: [campaigns.id] }) }));
var alertRelations = relations(alerts, ({ one }) => ({ user: one(users, { fields: [alerts.userId], references: [users.id] }), campaign: one(campaigns, { fields: [alerts.campaignId], references: [campaigns.id] }) }));
var budgetRelations = relations(budgets, ({ one }) => ({ user: one(users, { fields: [budgets.userId], references: [users.id] }), campaign: one(campaigns, { fields: [budgets.campaignId], references: [campaigns.id] }) }));
var landingPageRelations = relations(landingPages, ({ one }) => ({ user: one(users, { fields: [landingPages.userId], references: [users.id] }) }));
var chatSessionRelations = relations(chatSessions, ({ one, many }) => ({ user: one(users, { fields: [chatSessions.userId], references: [users.id] }), messages: many(chatMessages) }));
var chatMessageRelations = relations(chatMessages, ({ one }) => ({ session: one(chatSessions, { fields: [chatMessages.sessionId], references: [chatSessions.id] }) }));
var funnelRelations = relations(funnels, ({ one, many }) => ({ user: one(users, { fields: [funnels.userId], references: [users.id] }), campaign: one(campaigns, { fields: [funnels.campaignId], references: [campaigns.id] }), stages: many(funnelStages) }));
var funnelStageRelations = relations(funnelStages, ({ one }) => ({ funnel: one(funnels, { fields: [funnelStages.funnelId], references: [funnels.id] }) }));
var flowRelations = relations(flows, ({ one }) => ({ user: one(users, { fields: [flows.userId], references: [users.id] }), campaign: one(campaigns, { fields: [flows.campaignId], references: [campaigns.id] }) }));
var integrationRelations = relations(integrations, ({ one }) => ({ user: one(users, { fields: [integrations.userId], references: [users.id] }) }));
var FlowElementsSchema = z.object({ nodes: z.array(z.any()).default([]), edges: z.array(z.any()).default([]) }).nullable().optional().default({ nodes: [], edges: [] });
var insertUserSchema = createInsertSchema(users, { googleId: z.string().optional(), email: z.string().email("Email inv\xE1lido."), username: z.string().min(3, "Nome de usu\xE1rio deve ter pelo menos 3 caracteres."), password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres.").optional() }).omit({ id: true, createdAt: true, updatedAt: true });
var insertCampaignSchema = createInsertSchema(campaigns, { name: z.string().min(1, "Nome da campanha \xE9 obrigat\xF3rio."), budget: z.preprocess((val) => typeof val === "string" && val.trim() !== "" ? parseFloat(val) : typeof val === "number" ? val : void 0, z.number({ invalid_type_error: "Or\xE7amento deve ser um n\xFAmero" }).nullable().optional()), dailyBudget: z.preprocess((val) => typeof val === "string" && val.trim() !== "" ? parseFloat(val) : typeof val === "number" ? val : void 0, z.number({ invalid_type_error: "Or\xE7amento di\xE1rio deve ser um n\xFAmero" }).nullable().optional()), avgTicket: z.preprocess((val) => typeof val === "string" && val.trim() !== "" ? parseFloat(val) : typeof val === "number" ? val : void 0, z.number({ invalid_type_error: "Ticket m\xE9dio deve ser um n\xFAmero" }).nullable().optional()), startDate: z.preprocess((arg) => {
  if (typeof arg === "string" || arg instanceof Date) return new Date(arg);
  return void 0;
}, z.date().optional().nullable()), endDate: z.preprocess((arg) => {
  if (typeof arg === "string" || arg instanceof Date) return new Date(arg);
  return void 0;
}, z.date().optional().nullable()), platforms: z.preprocess((val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") return val.split(",").map((s) => s.trim()).filter((s) => s);
  return [];
}, z.array(z.string()).default([])), objectives: z.preprocess((val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") return val.split(",").map((s) => s.trim()).filter((s) => s);
  return [];
}, z.array(z.string()).default([])) }).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
var insertCreativeSchema = createInsertSchema(creatives, {
  name: z.string().min(1, "Nome do criativo \xE9 obrigat\xF3rio."),
  type: z.enum(creatives.type.enumValues),
  status: z.enum(creatives.status.enumValues).optional(),
  platforms: z.preprocess((val) => {
    if (Array.isArray(val)) {
      return val;
    }
    if (typeof val === "string") {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        return val.split(",").map((s) => s.trim()).filter(Boolean);
      }
    }
    return [];
  }, z.array(z.string()).optional()),
  fileUrl: z.string().nullable().optional(),
  thumbnailUrl: z.string().nullable().optional(),
  campaignId: z.preprocess(
    (val) => {
      if (val === "NONE" || val === null || val === void 0 || val === "") {
        return null;
      }
      const parsed = parseInt(String(val));
      return isNaN(parsed) ? null : parsed;
    },
    z.number().int().positive().nullable().optional()
  )
}).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
var insertCopySchema = createInsertSchema(copies, { userId: z.number().int().positive({ message: "ID do usu\xE1rio \xE9 obrigat\xF3rio e deve ser um n\xFAmero positivo." }), title: z.string().min(1, "T\xEDtulo da copy \xE9 obrigat\xF3rio."), content: z.string().min(1, "Conte\xFAdo (mainCopy) \xE9 obrigat\xF3rio."), purposeKey: z.string().min(1, "Chave da finalidade (purposeKey) \xE9 obrigat\xF3ria."), launchPhase: z.enum(launchPhaseEnum.enumValues, { required_error: "Fase de lan\xE7amento \xE9 obrigat\xF3ria.", invalid_type_error: "Fase de lan\xE7amento inv\xE1lida." }), details: z.record(z.any()).optional().nullable().default({}), baseInfo: z.record(z.any()).optional().nullable().default({}), fullGeneratedResponse: z.record(z.any()).optional().nullable().default({}), platform: z.string().optional().nullable(), isFavorite: z.boolean().optional().default(false), tags: z.array(z.string()).optional().nullable().default([]), campaignId: z.preprocess((val) => val === void 0 || val === null || val === "" || String(val).toUpperCase() === "NONE" ? null : parseInt(String(val)), z.number().int().positive().nullable().optional()) }).omit({ id: true, createdAt: true, lastUpdatedAt: true });
var insertFunnelSchema = createInsertSchema(funnels, { name: z.string().min(1, "O nome do funil \xE9 obrigat\xF3rio."), description: z.string().nullable().optional(), campaignId: z.preprocess((val) => {
  if (val === void 0 || val === null || val === "" || String(val).toUpperCase() === "NONE") {
    return null;
  }
  const parsed = parseInt(String(val));
  return isNaN(parsed) ? null : parsed;
}, z.number().int().positive().nullable().optional()) }).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
var insertFunnelStageSchema = createInsertSchema(funnelStages, { name: z.string().min(1, "O nome da etapa \xE9 obrigat\xF3rio."), description: z.string().nullable().optional(), order: z.number().int().min(0).default(0), config: z.record(z.any()).optional().nullable().default({}), funnelId: z.number().int().positive("ID do funil inv\xE1lido.") }).omit({ id: true, createdAt: true, updatedAt: true });
var insertLandingPageSchema = createInsertSchema(landingPages, { name: z.string().min(1, "Nome da landing page \xE9 obrigat\xF3rio."), slug: z.string().min(3, "Slug deve ter pelo menos 3 caracteres.").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inv\xE1lido."), grapesJsData: z.record(z.any()).optional().nullable(), studioProjectId: z.string().optional().nullable(), status: z.enum(landingPages.status.enumValues).optional() }).omit({ id: true, createdAt: true, updatedAt: true, userId: true, publicUrl: true, publishedAt: true });
var insertWhatsappMessageSchema = createInsertSchema(whatsappMessages, { contactNumber: z.string().min(1, "N\xFAmero de contato \xE9 obrigat\xF3rio."), message: z.string().min(1, "Mensagem \xE9 obrigat\xF3ria."), direction: z.enum(whatsappMessages.direction.enumValues) }).omit({ id: true, userId: true, timestamp: true, isRead: true });
var insertAlertSchema = createInsertSchema(alerts, { type: z.enum(alerts.type.enumValues), title: z.string().min(1, "T\xEDtulo do alerta \xE9 obrigat\xF3rio."), message: z.string().min(1, "Mensagem do alerta \xE9 obrigat\xF3ria.") }).omit({ id: true, userId: true, createdAt: true, isRead: true });
var insertBudgetSchema = createInsertSchema(budgets, { totalBudget: z.preprocess((val) => typeof val === "string" && val.trim() !== "" ? parseFloat(val) : typeof val === "number" ? val : void 0, z.number({ required_error: "Or\xE7amento total \xE9 obrigat\xF3rio.", invalid_type_error: "Or\xE7amento total deve ser um n\xFAmero." })), spentAmount: z.preprocess((val) => typeof val === "string" && val.trim() !== "" ? parseFloat(val) : typeof val === "number" ? val : void 0, z.number({ invalid_type_error: "Valor gasto deve ser um n\xFAmero." }).default(0).optional()), period: z.enum(budgets.period.enumValues), startDate: z.preprocess((arg) => {
  if (typeof arg === "string" || arg instanceof Date) return new Date(arg);
  return void 0;
}, z.date({ required_error: "Data de in\xEDcio \xE9 obrigat\xF3ria." })), endDate: z.preprocess((arg) => {
  if (typeof arg === "string" || arg instanceof Date) return new Date(arg);
  return void 0;
}, z.date().optional().nullable()), campaignId: z.preprocess((val) => val === void 0 || val === null || val === "" || String(val).toUpperCase() === "NONE" ? null : parseInt(String(val)), z.number().int().positive().nullable().optional()) }).omit({ id: true, createdAt: true, userId: true });
var insertChatSessionSchema = createInsertSchema(chatSessions, { title: z.string().min(1, "T\xEDtulo da sess\xE3o \xE9 obrigat\xF3rio.").default("Nova Conversa").optional() }).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
var insertChatMessageSchema = createInsertSchema(chatMessages, { text: z.string().min(1, "O texto da mensagem \xE9 obrigat\xF3rio."), sender: z.enum(chatSenderEnum.enumValues), sessionId: z.number().int().positive(), attachmentUrl: z.string().url().optional().nullable() }).omit({ id: true, timestamp: true });
var insertMetricSchema = createInsertSchema(metrics, { campaignId: z.number().int().positive(), userId: z.number().int().positive(), date: z.preprocess((arg) => {
  if (typeof arg === "string" || arg instanceof Date) return new Date(arg);
  return void 0;
}, z.date()), impressions: z.number().int().min(0).default(0), clicks: z.number().int().min(0).default(0), conversions: z.number().int().min(0).default(0), cost: z.preprocess((val) => typeof val === "string" && val.trim() !== "" ? parseFloat(val) : typeof val === "number" ? val : 0, z.number().min(0).default(0)), revenue: z.preprocess((val) => typeof val === "string" && val.trim() !== "" ? parseFloat(val) : typeof val === "number" ? val : 0, z.number().min(0).default(0)), leads: z.number().int().min(0).default(0) }).omit({ id: true, createdAt: true });
var insertFlowSchema = createInsertSchema(flows, { name: z.string().min(1, "Nome do fluxo \xE9 obrigat\xF3rio."), status: z.enum(flowStatusEnum.enumValues).default("draft"), elements: FlowElementsSchema, campaignId: z.preprocess((val) => val === void 0 || val === null || val === "" || String(val).toUpperCase() === "NONE" ? null : parseInt(String(val)), z.number().int().positive().nullable().optional()) }).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
var insertIntegrationSchema = createInsertSchema(integrations).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
var allCopyPurposesConfig = [
  { key: "prelaunch_ad_event_invitation", label: "An\xFAncio: Convite para Evento Online Gratuito", phase: "pre_launch", category: "An\xFAncios (Pr\xE9-Lan\xE7amento)", description: "Crie an\xFAncios chamativos para convidar pessoas para seu webinar, masterclass ou live.", fields: [{ name: "eventName", label: "Nome do Evento *", type: "text", placeholder: 'Ex: Masterclass "Decole Seu Neg\xF3cio Online"', tooltip: "O t\xEDtulo principal do seu evento.", required: true }, { name: "eventSubtitle", label: "Subt\xEDtulo do Evento (Opcional)", type: "text", placeholder: "Ex: O guia definitivo para...", tooltip: "Uma frase curta para complementar o nome." }, { name: "eventFormat", label: "Formato do Evento", type: "text", placeholder: "Ex: Workshop online de 3 dias via Zoom", tooltip: "Descreva como ser\xE1 o evento (live, gravado, desafio, etc.).", defaultValue: "Webinar Ao Vivo" }, { name: "eventDateTime", label: "Data e Hora Principal do Evento *", type: "text", placeholder: "Ex: Ter\xE7a, 25 de Junho, \xE0s 20h (Hor\xE1rio de Bras\xEDlia)", tooltip: "Quando o evento principal acontecer\xE1? Inclua fuso hor\xE1rio se relevante.", required: true }, { name: "eventDuration", label: "Dura\xE7\xE3o Estimada do Evento", type: "text", placeholder: "Ex: Aproximadamente 1h30", tooltip: "Quanto tempo o p\xFAblico deve reservar?" }, { name: "eventPromise", label: "Principal Promessa/Transforma\xE7\xE3o do Evento *", type: "textarea", placeholder: "Ex: Voc\xEA vai descobrir o m\xE9todo exato para criar an\xFAncios que vendem todos os dias, mesmo come\xE7ando do zero.", tooltip: "O que a pessoa vai ganhar/aprender de mais valioso?", required: true }, { name: "eventTopics", label: "Principais T\xF3picos Abordados (1 por linha) *", type: "textarea", placeholder: "Ex:\n- Como definir seu p\xFAblico ideal\n- Os 3 erros que te fazem perder dinheiro em an\xFAncios\n- O segredo das headlines que convertem", tooltip: "Liste os pontos chave que ser\xE3o ensinados.", required: true }, { name: "eventTargetAudience", label: "P\xFAblico Espec\xEDfico Deste Evento", type: "text", placeholder: "Ex: Empreendedores que j\xE1 tentaram anunciar e n\xE3o tiveram resultado", tooltip: "Para quem este evento \xE9 especialmente desenhado?" }, { name: "eventCTA", label: "Chamada para A\xE7\xE3o do An\xFAncio *", type: "text", placeholder: 'Ex: "Garanta sua vaga gratuita agora!" ou "Clique em Saiba Mais e inscreva-se!"', tooltip: "O que voc\xEA quer que a pessoa fa\xE7a ao ver o an\xFAncio?", required: true, defaultValue: "Inscreva-se Gratuitamente!" }, { name: "urgencyScarcityElement", label: "Elemento de Urg\xEAncia/Escassez (Opcional)", type: "text", placeholder: "Ex: Vagas limitadas, B\xF4nus para os 100 primeiros inscritos", tooltip: "Algum motivo para a pessoa agir r\xE1pido?" }] },
  { key: "prelaunch_ad_lead_magnet_download", label: "An\xFAncio: Download de Material Rico", phase: "pre_launch", category: "An\xFAncios (Pr\xE9-Lan\xE7amento)", description: "Desenvolva an\xFAncios que incentivam o download de e-books, checklists ou outros materiais gratuitos.", fields: [{ name: "leadMagnetTitle", label: "T\xEDtulo do Material Rico *", type: "text", placeholder: "Ex: Guia Completo: 5 Passos Para Organizar Suas Finan\xE7as", tooltip: "O nome chamativo do seu e-book, checklist, template, etc.", required: true }, { name: "leadMagnetFormat", label: "Formato do Material Rico", type: "text", placeholder: "Ex: E-book em PDF com 30 p\xE1ginas", tooltip: "Qual o formato pr\xE1tico do material?", defaultValue: "E-book PDF" }, { name: "leadMagnetBenefit", label: "Principal Benef\xEDcio/Problema que Resolve *", type: "textarea", placeholder: "Ex: Aprenda a sair das d\xEDvidas e come\xE7ar a investir em 30 dias com este guia pr\xE1tico.", tooltip: "Qual a grande vantagem ou solu\xE7\xE3o que o material oferece?", required: true }, { name: "leadMagnetContentTeaser", label: "Conte\xFAdo Resumido/Destaques (1 por linha)", type: "textarea", placeholder: "Ex:\n- Checklist para controle de gastos\n- Planilha de or\xE7amento mensal pronta para usar", tooltip: "O que a pessoa encontrar\xE1 de mais valioso dentro do material?" }, { name: "targetAudienceForMagnet", label: "P\xFAblico Ideal para este Material", type: "text", placeholder: "Ex: Pessoas que se sentem perdidas com suas finan\xE7as pessoais.", tooltip: "Para quem este material \xE9 mais indicado?" }, { name: "leadMagnetCTA", label: "Chamada para A\xE7\xE3o do An\xFAncio *", type: "text", placeholder: 'Ex: "Baixe seu guia gratuito agora!"', tooltip: "O que voc\xEA quer que a pessoa fa\xE7a?", required: true, defaultValue: "Download Gratuito!" }] },
  { key: "prelaunch_ad_waitlist_vip", label: "An\xFAncio: Lista de Espera/VIP", phase: "pre_launch", category: "An\xFAncios (Pr\xE9-Lan\xE7amento)", description: "Crie an\xFAncios para construir uma lista de espera ou grupo VIP, gerando antecipa\xE7\xE3o para seu lan\xE7amento.", fields: [{ name: "productOrOfferNameVip", label: "Nome do Produto/Oferta da Lista VIP *", type: "text", placeholder: "Ex: Acesso Antecipado ao Curso X", tooltip: "Sobre qual produto/servi\xE7o \xE9 a lista de espera/VIP?", required: true }, { name: "vipBenefits", label: "Principais Benef\xEDcios de Entrar na Lista VIP (1 por linha) *", type: "textarea", placeholder: "Ex:\n- Desconto exclusivo no lan\xE7amento\n- Acesso a b\xF4nus secretos\n- Ser o primeiro a saber das novidades", tooltip: "Quais vantagens os inscritos ter\xE3o?", required: true }, { name: "whatToExpectVip", label: "O que os Membros VIP Receber\xE3o/Saber\xE3o Primeiro?", type: "textarea", placeholder: "Ex: Detalhes completos do curso, data oficial de lan\xE7amento, link de compra antecipada.", tooltip: "Informe o que ser\xE1 comunicado ou oferecido primeiro aos membros." }, { name: "ctaForVipList", label: "Chamada para A\xE7\xE3o do An\xFAncio para Lista VIP *", type: "text", placeholder: 'Ex: "Entre para a Lista VIP!" ou "Quero Acesso Antecipado!"', tooltip: "Qual o CTA para o an\xFAncio da lista?", required: true, defaultValue: "Quero Ser VIP!" }, { name: "senseOfExclusivity", label: "Elemento de Exclusividade/Escassez (Opcional)", type: "text", placeholder: "Ex: Apenas 100 vagas no grupo VIP, Acesso limitado por 48h.", tooltip: "Como criar um senso de oportunidade \xFAnica?" }] },
  { key: "prelaunch_email_welcome_confirmation", label: "E-mail: Boas-vindas e Confirma\xE7\xE3o", phase: "pre_launch", category: "E-mails (Pr\xE9-Lan\xE7amento)", description: "Crie e-mails de boas-vindas para novos inscritos, confirmando a inscri\xE7\xE3o e entregando o prometido.", fields: [{ name: "signupReason", label: "Motivo da Inscri\xE7\xE3o do Lead *", type: "text", placeholder: "Ex: Inscri\xE7\xE3o na Masterclass XPTO, Download do Guia Y", tooltip: "O que o lead fez para entrar na sua lista e receber este e-mail?", required: true }, { name: "deliveredItemName", label: "Nome do Item Entregue (se houver)", type: "text", placeholder: "Ex: Acesso \xE0 Masterclass, Seu Guia de Finan\xE7as", tooltip: "Nome do evento/material que est\xE1 sendo confirmado/entregue." }, { name: "deliveredItemLink", label: "Link de Acesso/Download (se houver)", type: "text", placeholder: "Ex: https://...", tooltip: "O link direto para o evento, material, grupo, etc." }, { name: "senderName", label: "Nome do Remetente do E-mail *", type: "text", placeholder: "Ex: Jo\xE3o Silva da Empresa XPTO", tooltip: "Como voc\xEA ou sua empresa devem ser identificados?", required: true }, { name: "nextStepsForLead", label: "Pr\xF3ximos Passos Sugeridos (1 por linha)", type: "textarea", placeholder: "Ex:\n- Adicione este e-mail aos seus contatos.\n- Marque na agenda o dia do nosso evento!", tooltip: "O que voc\xEA quer que o lead fa\xE7a em seguida?" }, { name: "valueTeaser", label: "Pequeno Teaser de Conte\xFAdo Futuro (Opcional)", type: "textarea", placeholder: "Ex: Nos pr\xF3ximos dias, vou compartilhar dicas exclusivas sobre X...", tooltip: "Uma pequena amostra do que mais ele pode esperar." }] },
  { key: "prelaunch_email_value_nurturing", label: "E-mail: Conte\xFAdo de Valor (Aquecimento)", phase: "pre_launch", category: "E-mails (Pr\xE9-Lan\xE7amento)", description: "Escreva e-mails que entregam valor, educam e aquecem sua lista para o lan\xE7amento.", fields: [{ name: "emailSubject", label: "Assunto do E-mail *", type: "text", placeholder: "Ex: O Segredo N\xBA1 para [Resolver Dor]", tooltip: "Crie um assunto que gere curiosidade e abertura.", required: true }, { name: "mainProblemAddressed", label: "Principal Problema/Dor Abordado no E-mail *", type: "text", placeholder: "Ex: Falta de tempo para estudar, Dificuldade em economizar", tooltip: "Qual dor espec\xEDfica este e-mail vai tocar?", required: true }, { name: "coreContentValue", label: "Conte\xFAdo de Valor Principal do E-mail (Resumo) *", type: "textarea", placeholder: "Ex: Uma dica pr\xE1tica sobre X, Um insight sobre Y, Uma breve hist\xF3ria que ensina Z.", tooltip: "Qual a principal mensagem de valor que ser\xE1 entregue?", required: true }, { name: "connectionToLaunch", label: "Como este Conte\xFAdo se Conecta ao Pr\xF3ximo Lan\xE7amento? (Opcional)", type: "textarea", placeholder: "Ex: Este \xE9 um dos pilares do nosso novo curso...", tooltip: "Fa\xE7a uma ponte sutil para o que est\xE1 por vir, se aplic\xE1vel." }, { name: "emailCTA", label: "Chamada para A\xE7\xE3o do E-mail (Opcional)", type: "text", placeholder: 'Ex: "Responda este e-mail com sua d\xFAvida", "Leia o artigo completo aqui"', tooltip: "Qual a\xE7\xE3o voc\xEA quer que o leitor tome ap\xF3s ler este e-mail de valor?" }] },
  { key: "prelaunch_social_post_value_engagement", label: "Post Social: Conte\xFAdo de Valor (Educa\xE7\xE3o/Engajamento)", phase: "pre_launch", category: "Posts Redes Sociais (Pr\xE9-Lan\xE7amento)", description: "Elabore posts para redes sociais que eduquem e engajem sua audi\xEAncia antes do lan\xE7amento.", fields: [{ name: "postTopic", label: "T\xF3pico Central do Post *", type: "text", placeholder: "Ex: 3 Mitos sobre Investimentos", tooltip: "Sobre qual assunto espec\xEDfico ser\xE1 o post?", required: true }, { name: "postFormatSuggestion", label: "Formato Sugerido", type: "select", options: [{ value: "carrossel", label: "Carrossel" }, { value: "reels_script", label: "Roteiro Reels/TikTok" }, { value: "imagem_unica_texto", label: "Imagem \xDAnica com Texto Longo" }, { value: "enquete_story", label: "Enquete para Story" }], tooltip: "Qual formato visual/de conte\xFAdo \xE9 mais adequado?", defaultValue: "carrossel" }, { name: "mainTeachingPoint", label: "Principal Ensinamento/Dica *", type: "textarea", placeholder: "Ex: A import\xE2ncia de come\xE7ar pequeno.", tooltip: "Qual a mensagem chave ou li\xE7\xE3o que o p\xFAblico deve tirar?", required: true }, { name: "supportingPoints", label: "Pontos de Suporte/Detalhes (1 por linha)", type: "textarea", placeholder: "Ex:\n- Dica pr\xE1tica 1...\n- Exemplo real...", tooltip: "Detalhes, exemplos ou passos que sustentam o ensinamento principal." }, { name: "engagementPrompt", label: "Chamada para Engajamento *", type: "text", placeholder: 'Ex: "Qual sua maior dificuldade sobre X? Comenta aqui!"', tooltip: "Como incentivar coment\xE1rios, salvamentos, compartilhamentos?", required: true }, { name: "relevantHashtags", label: "Hashtags Relevantes (,)", type: "text", placeholder: "#dicasfinanceiras, #produtividade", tooltip: "Sugest\xF5es de hashtags." }] },
  { key: "prelaunch_social_post_anticipation", label: "Post Social: Curiosidade/Antecipa\xE7\xE3o", phase: "pre_launch", category: "Posts Redes Sociais (Pr\xE9-Lan\xE7amento)", description: "Gere expectativa com posts que agu\xE7am a curiosidade sobre o que est\xE1 por vir.", fields: [{ name: "teaserTopic", label: "T\xF3pico do Teaser/Antecipa\xE7\xE3o *", type: "text", placeholder: "Ex: Algo novo chegando, Uma solu\xE7\xE3o para X", tooltip: "Sobre o que voc\xEA quer gerar curiosidade?", required: true }, { name: "curiosityHook", label: "Gancho de Curiosidade Principal *", type: "textarea", placeholder: 'Ex: "Voc\xEA j\xE1 imaginou se...? Em breve, uma novidade que vai mudar tudo."', tooltip: "Qual frase ou pergunta vai prender a aten\xE7\xE3o e gerar especula\xE7\xE3o?", required: true }, { name: "hintWithoutRevealing", label: "Dica Sutil (Sem Revelar Tudo)", type: "text", placeholder: 'Ex: "Prepare-se para simplificar Y", "Tem a ver com Z"', tooltip: "Uma pequena pista do que se trata, mas sem entregar o jogo." }, { name: "anticipationCTA", label: "Chamada para A\xE7\xE3o de Antecipa\xE7\xE3o", type: "text", placeholder: 'Ex: "Fique de olho nos nossos stories!", "Ative as notifica\xE7\xF5es!"', tooltip: "O que voc\xEA quer que o p\xFAblico fa\xE7a para n\xE3o perder a novidade?" }, { name: "visualSuggestion", label: "Sugest\xE3o de Imagem/V\xEDdeo para o Post", type: "text", placeholder: "Ex: Imagem misteriosa com data, GIF animado com contagem regressiva", tooltip: "Que tipo de visual acompanharia bem este post de antecipa\xE7\xE3o?" }] },
  { key: "prelaunch_landing_page_title", label: "P\xE1gina de Captura: T\xEDtulo Principal", phase: "pre_launch", category: "P\xE1gina de Captura", description: "Desenvolva t\xEDtulos (headlines) magn\xE9ticos para suas p\xE1ginas de captura de leads.", fields: [{ name: "leadMagnetOrEventName", label: "Nome da Isca Digital ou Evento da P\xE1gina *", type: "text", placeholder: "Ex: E-book Gratuito, Webinar Exclusivo", tooltip: "O que est\xE1 sendo oferecido na p\xE1gina de captura?", required: true }, { name: "mainBenefitForLead", label: "Principal Benef\xEDcio para o Lead ao se Inscrever *", type: "textarea", placeholder: "Ex: Descubra como triplicar suas vendas, Aprenda a investir do zero", tooltip: "Qual a maior vantagem que o lead ter\xE1 ao fornecer os dados?", required: true }, { name: "targetAudienceFocusLp", label: "Foco no P\xFAblico-Alvo da Landing Page", type: "text", placeholder: "Ex: Para quem est\xE1 cansado de X, Se voc\xEA \xE9 Y...", tooltip: "Como o t\xEDtulo pode se conectar diretamente com o p\xFAblico-alvo?" }, { name: "urgencyOrScarcityLp", label: "Elemento de Urg\xEAncia/Escassez (Opcional)", type: "text", placeholder: "Ex: Vagas limitadas, B\xF4nus por tempo limitado", tooltip: "Algum motivo para o lead se inscrever agora?" }, { name: "keywordForSeoLp", label: "Palavra-chave Principal (Opcional)", type: "text", placeholder: 'Ex: "curso de marketing digital"', tooltip: "Se houver uma palavra-chave importante para SEO, mencione-a." }] },
  { key: "launch_sales_page_headline", label: "P\xE1gina de Vendas: Headline Principal", phase: "launch", category: "P\xE1gina de Vendas", description: "Crie headlines impactantes e persuasivas para o topo da sua p\xE1gina de vendas.", fields: [{ name: "productName", label: "Nome do Produto/Oferta Principal *", type: "text", placeholder: 'Ex: Curso Online "M\xE9todo Vendas Impar\xE1veis"', required: true, tooltip: "O nome exato do seu produto/servi\xE7o." }, { name: "mainTransformation", label: "Principal Transforma\xE7\xE3o/Resultado da Oferta *", type: "textarea", placeholder: "Ex: Conquistar seus primeiros 10 clientes em 30 dias.", required: true, tooltip: "O resultado final mais desejado que seu cliente alcan\xE7ar\xE1." }, { name: "targetAudiencePain", label: "Principal Dor/Problema do P\xFAblico Resolvido *", type: "text", placeholder: "Ex: Dificuldade em atrair clientes qualificados.", required: true, tooltip: "Qual o maior problema que seu produto soluciona?" }, { name: "uniqueMechanism", label: "Mecanismo \xDAnico/Diferencial (Opcional)", type: "text", placeholder: 'Ex: Nosso m\xE9todo "Cliente Atrai Cliente".', tooltip: "Sua abordagem \xFAnica." }, { name: "timeOrEffortElement", label: "Elemento de Tempo/Esfor\xE7o (Opcional)", type: "text", placeholder: "Ex: Em apenas 15 minutos por dia.", tooltip: "Como a oferta economiza tempo ou simplifica o esfor\xE7o?" }] },
  { key: "launch_ad_direct_to_sales_page", label: "An\xFAncio: Direto para P\xE1gina de Vendas", phase: "launch", category: "An\xFAncios (Lan\xE7amento)", description: "Desenvolva an\xFAncios focados em levar tr\xE1fego qualificado diretamente para sua p\xE1gina de vendas.", fields: [{ name: "productName", label: "Nome do Produto/Oferta Principal *", type: "text", required: true, tooltip: "O nome exato do seu produto/servi\xE7o." }, { name: "offerHeadline", label: "Headline Principal do An\xFAncio *", type: "text", placeholder: "Ex: Cansado de...? Descubra como!", required: true, tooltip: "A frase de impacto para o an\xFAncio." }, { name: "keyBenefits", label: "Principais Benef\xEDcios da Oferta (1 por linha) *", type: "textarea", placeholder: "Ex:\n- Aumente suas vendas\n- Tenha clareza", required: true, tooltip: "Os resultados mais atraentes para o cliente." }, { name: "targetAudienceFocus", label: "Foco no P\xFAblico-Alvo *", type: "text", placeholder: "Ex: Para coaches que querem lotar a agenda.", required: true, tooltip: "Como o an\xFAncio se conecta diretamente com o p\xFAblico-alvo." }, { name: "callToActionSalesPage", label: "CTA para P\xE1gina de Vendas *", type: "text", placeholder: 'Ex: "Clique em Saiba Mais!"', required: true, defaultValue: "Ver Detalhes e Inscrever-se!" }, { name: "urgencyElementLaunch", label: "Urg\xEAncia/Escassez (Opcional)", type: "text", placeholder: "Ex: Inscri\xE7\xF5es S\xD3 esta semana!", tooltip: "Por que agir agora?" }] },
  { key: "launch_email_cart_open", label: "E-mail: Abertura de Carrinho", phase: "launch", category: "E-mails (Lan\xE7amento)", description: "Escreva o e-mail crucial que anuncia a abertura das vendas do seu produto ou servi\xE7o.", fields: [{ name: "productName", label: "Nome do Produto/Oferta Principal *", type: "text", required: true, tooltip: "O nome exato do seu produto/servi\xE7o." }, { name: "greetingLine", label: "Sauda\xE7\xE3o Personalizada (Opcional)", type: "text", placeholder: "Ex: Chegou o momento, [Nome]!", tooltip: "Uma abertura de e-mail mais pessoal." }, { name: "mainOfferAnnouncement", label: "An\xFAncio Principal da Abertura *", type: "textarea", placeholder: "Ex: As portas para o [Produto] est\xE3o abertas!", required: true, tooltip: "A mensagem central informando que as vendas come\xE7aram." }, { name: "linkToSalesPage", label: "Link da P\xE1gina de Vendas *", type: "text", placeholder: "https://...", required: true, tooltip: "URL completa da sua p\xE1gina de vendas." }, { name: "keyBonusesIfAny", label: "B\xF4nus Principais (1 por linha, opcional)", type: "textarea", placeholder: "Ex:\n- B\xF4nus 1: Acesso VIP\n- B\xF4nus 2: Mentoria", tooltip: "Se houver b\xF4nus importantes para a abertura, liste-os." }, { name: "reasonToActNow", label: "Motivo para Agir Agora *", type: "text", placeholder: "Ex: B\xF4nus para os 50 primeiros.", required: true, tooltip: "Por que o lead deve comprar imediatamente?" }, { name: "senderSignature", label: "Assinatura do E-mail *", type: "text", placeholder: "Ex: Abra\xE7os, Jo\xE3o Silva", required: true }] },
  { key: "launch_email_testimonial_proof", label: "E-mail: Prova Social/Depoimentos", phase: "launch", category: "E-mails (Lan\xE7amento)", description: "Use o poder da prova social com e-mails que destacam depoimentos de clientes.", fields: [{ name: "productNameProof", label: "Nome do Produto/Oferta *", type: "text", required: true, tooltip: "Qual produto/servi\xE7o os depoimentos se referem?" }, { name: "testimonialHighlight", label: "Destaque Principal do Depoimento *", type: "textarea", placeholder: 'Ex: "Transformou minha forma de ver X", "Resultados em Y semanas"', tooltip: "Qual a parte mais impactante do depoimento a ser usada?", required: true }, { name: "customerNameOrProfile", label: "Nome/Perfil do Cliente (Opcional)", type: "text", placeholder: "Ex: Maria S., Empreendedora Digital", tooltip: "Como identificar quem deu o depoimento?" }, { name: "linkToMoreTestimonials", label: "Link para Mais Depoimentos (Opcional)", type: "text", placeholder: "Ex: Veja mais hist\xF3rias de sucesso aqui...", tooltip: "Se tiver uma p\xE1gina com mais provas sociais." }] },
  { key: "launch_email_objection_handling", label: "E-mail: Quebra de Obje\xE7\xF5es", phase: "launch", category: "E-mails (Lan\xE7amento)", description: "Antecipe e responda \xE0s principais obje\xE7\xF5es dos seus leads por e-mail.", fields: [{ name: "commonObjection", label: "Obje\xE7\xE3o Comum a ser Quebrada *", type: "text", placeholder: 'Ex: "N\xE3o tenho tempo", "\xC9 muito caro", "Ser\xE1 que funciona para mim?"', tooltip: "Qual d\xFAvida ou receio comum seu p\xFAblico tem?", required: true }, { name: "counterArgumentSolution", label: "Contra-argumento/Solu\xE7\xE3o para a Obje\xE7\xE3o *", type: "textarea", placeholder: 'Ex: "Nosso m\xE9todo economiza seu tempo...", "Compare o investimento com o retorno...", "Veja casos de sucesso de pessoas como voc\xEA..."', tooltip: "Como voc\xEA pode tranquilizar o lead e mostrar o valor?", required: true }, { name: "reiterateBenefit", label: "Reafirmar Principal Benef\xEDcio da Oferta", type: "text", placeholder: "Ex: Lembre-se, voc\xEA vai alcan\xE7ar X...", tooltip: "Reforce a principal transforma\xE7\xE3o ou resultado." }] },
  { key: "launch_email_last_chance_24h", label: "E-mail: \xDAltima Chance (24h)", phase: "launch", category: "E-mails (Lan\xE7amento)", description: "Crie e-mails de urg\xEAncia para as \xFAltimas 24 horas da sua oferta.", fields: [{ name: "productNameLastChance", label: "Nome do Produto/Oferta *", type: "text", required: true, tooltip: "Qual produto/servi\xE7o est\xE1 com as inscri\xE7\xF5es encerrando?" }, { name: "urgencyReason", label: "Motivo da Urg\xEAncia (\xDAltimas 24h) *", type: "text", placeholder: "Ex: Carrinho fecha HOJE \xE0 meia-noite!", tooltip: "Deixe claro que o tempo est\xE1 acabando.", required: true }, { name: "whatTheyWillLose", label: "O que Perder\xE3o se N\xE3o Agirem Agora (FOMO) *", type: "textarea", placeholder: "Ex: B\xF4nus exclusivos, Desconto especial de lan\xE7amento, A oportunidade de transformar X...", tooltip: "Crie o medo de perder a oportunidade (Fear Of Missing Out).", required: true }, { name: "finalCTA", label: "Chamada para A\xE7\xE3o Final e Direta *", type: "text", placeholder: 'Ex: "Garanta sua vaga AGORA!", "\xDAltima chance de entrar!"', tooltip: "Seja direto e incentive a a\xE7\xE3o imediata.", required: true }] },
  { key: "launch_email_cart_closing_soon", label: "E-mail: Carrinho Fechando em Breve", phase: "launch", category: "E-mails (Lan\xE7amento)", description: "Alerte sua lista que o carrinho de compras est\xE1 prestes a fechar (ex: \xFAltimas horas).", fields: [{ name: "productNameClosing", label: "Nome do Produto/Oferta *", type: "text", required: true, tooltip: "Qual produto/servi\xE7o est\xE1 com as inscri\xE7\xF5es quase encerrando?" }, { name: "closingTimeframe", label: "Tempo Restante Exato *", type: "text", placeholder: 'Ex: "\xDALTIMAS 3 HORAS!", "Fecha em menos de 1 hora!"', tooltip: "Especifique o tempo exato restante.", required: true }, { name: "summaryOfOffer", label: "Breve Resumo da Oferta e Benef\xEDcio Principal", type: "textarea", placeholder: "Ex: N\xE3o perca a chance de [Benef\xEDcio Principal] com o [Produto].", tooltip: "Relembre rapidamente o valor da oferta." }, { name: "directLinkToPurchase", label: "Link Direto para Compra/Inscri\xE7\xE3o *", type: "text", placeholder: "https://...", tooltip: "Facilite o acesso final \xE0 p\xE1gina de checkout.", required: true }] },
  { key: "launch_social_post_product_demo", label: "Post Social: Demonstra\xE7\xE3o do Produto", phase: "launch", category: "Posts Redes Sociais (Lan\xE7amento)", description: "Mostre seu produto em a\xE7\xE3o com posts de demonstra\xE7\xE3o para redes sociais.", fields: [{ name: "featureDemonstrated", label: "Funcionalidade/Aspecto Demonstrado *", type: "text", placeholder: "Ex: Como usar o m\xF3dulo X, Resultado da t\xE9cnica Y", tooltip: "O que especificamente ser\xE1 mostrado no post?", required: true }, { name: "benefitOfFeature", label: "Benef\xEDcio Direto da Funcionalidade Demonstrada *", type: "text", placeholder: "Ex: Economize horas de trabalho, Crie Z em minutos", tooltip: "Como isso ajuda o usu\xE1rio na pr\xE1tica?", required: true }, { name: "demoCTA", label: "Chamada para A\xE7\xE3o do Post de Demo", type: "text", placeholder: 'Ex: "Veja como \xE9 f\xE1cil!", "Experimente voc\xEA tamb\xE9m!"', tooltip: "O que voc\xEA quer que o p\xFAblico sinta ou fa\xE7a?" }, { name: "visualSuggestionDemo", label: "Sugest\xE3o de Visual (V\xEDdeo Curto, GIF, Carrossel)", type: "text", placeholder: "Ex: V\xEDdeo de tela mostrando o passo a passo.", tooltip: "Qual formato visual seria ideal para esta demonstra\xE7\xE3o?" }] },
  { key: "launch_social_post_live_qa", label: "Post Social: Sess\xE3o de Q&A Ao Vivo", phase: "launch", category: "Posts Redes Sociais (Lan\xE7amento)", description: "Promova e convide para sess\xF5es de Perguntas e Respostas ao vivo.", fields: [{ name: "liveQATopic", label: "T\xF3pico Principal da Live de Q&A *", type: "text", placeholder: "Ex: Tirando todas as d\xFAvidas sobre o Curso X", tooltip: "Qual ser\xE1 o foco da sess\xE3o ao vivo?", required: true }, { name: "liveDateTime", label: "Data e Hora da Live *", type: "text", placeholder: "Ex: Amanh\xE3, \xE0s 19h, no nosso Instagram", tooltip: "Quando e onde acontecer\xE1 a live?", required: true }, { name: "guestSpeaker", label: "Convidado Especial (se houver)", type: "text", placeholder: "Ex: Com a participa\xE7\xE3o de [Nome do Especialista]", tooltip: "Haver\xE1 algum convidado na live?" }, { name: "liveCTA", label: "Chamada para A\xE7\xE3o para a Live", type: "text", placeholder: 'Ex: "Defina o lembrete!", "Envie suas perguntas antecipadamente!"', tooltip: "O que voc\xEA quer que o p\xFAblico fa\xE7a?" }] },
  { key: "postlaunch_email_thank_you_non_buyers", label: "E-mail: Agradecimento para N\xE3o Compradores", phase: "post_launch", category: "E-mails (P\xF3s-Lan\xE7amento)", description: "Prepare um e-mail de agradecimento para quem participou do lan\xE7amento mas n\xE3o comprou, mantendo o relacionamento.", fields: [{ name: "launchName", label: "Nome do Lan\xE7amento Encerrado *", type: "text", placeholder: "Ex: Lan\xE7amento Curso Vendas Impar\xE1veis", required: true, tooltip: "Qual produto/oferta teve o carrinho fechado?" }, { name: "mainThankYouMessage", label: "Mensagem Principal de Agradecimento *", type: "textarea", placeholder: "Ex: Gostaria de agradecer imensamente seu interesse e participa\xE7\xE3o.", required: true, tooltip: "Seja genu\xEDno no agradecimento." }, { name: "valueDeliveredDuringLaunch", label: "Relembrar Valor Entregue (Opcional)", type: "text", placeholder: "Ex: Espero que os conte\xFAdos da Semana X tenham sido \xFAteis para voc\xEA.", tooltip: "Mencione brevemente algum valor que foi compartilhado gratuitamente." }, { name: "futureOpportunityTeaser", label: "Teaser para Futuras Oportunidades (Opcional)", type: "text", placeholder: "Ex: Fique de olho, pois em breve teremos mais novidades.", tooltip: "Deixe uma porta aberta para o futuro." }, { name: "feedbackRequestLink", label: "Link para Pesquisa de Feedback (Opcional)", type: "text", placeholder: "Ex: https://forms.gle/suapesquisa", tooltip: "Se for pedir feedback, coloque o link aqui." }] },
  { key: "postlaunch_email_survey_buyers", label: "E-mail: Pesquisa de Satisfa\xE7\xE3o (Compradores)", phase: "post_launch", category: "E-mails (P\xF3s-Lan\xE7amento)", description: "Colete feedback valioso dos seus novos clientes atrav\xE9s de e-mails de pesquisa.", fields: [
    { name: "productPurchased", label: "Produto/Servi\xE7o Comprado *", type: "text", required: true, tooltip: "Qual produto o cliente adquiriu?" },
    { name: "surveyPurpose", label: "Principal Objetivo da Pesquisa *", type: "text", placeholder: "Ex: Melhorar o produto, Entender a experi\xEAncia do cliente", tooltip: "O que voc\xEA quer descobrir com esta pesquisa?", required: true },
    { name: "linkToSurvey", label: "Link para a Pesquisa *", type: "text", placeholder: "Ex: https://forms.gle/suapesquisa", tooltip: "Onde o cliente pode responder?", required: true },
    { name: "incentiveForCompletion", label: "Incentivo para Completar (Opcional)", type: "text", placeholder: "Ex: Concorra a um brinde, Cupom de desconto na pr\xF3xima compra", tooltip: "Algum benef\xEDcio por responder?" }
  ] },
  { key: "postlaunch_email_upsell_cross_sell", label: "E-mail: Upsell/Cross-sell para Compradores", phase: "post_launch", category: "E-mails (P\xF3s-Lan\xE7amento)", description: "Apresente ofertas complementares para quem j\xE1 comprou de voc\xEA.", fields: [
    { name: "originalProductPurchased", label: "Produto Original Comprado *", type: "text", required: true, tooltip: "Qual produto o cliente j\xE1 comprou?" },
    { name: "upsellProductName", label: "Nome do Produto de Upsell/Cross-sell *", type: "text", required: true, tooltip: "Qual o pr\xF3ximo produto a ser oferecido?" },
    { name: "upsellBenefitConnection", label: "Benef\xEDcio do Upsell e Conex\xE3o com Compra Anterior *", type: "textarea", placeholder: 'Ex: "Como voc\xEA adorou X, vai amar Y que complementa...", "Leve seus resultados para o pr\xF3ximo n\xEDvel com Z"', tooltip: "Como o novo produto melhora ou complementa a experi\xEAncia anterior?", required: true },
    { name: "upsellSpecialOffer", label: "Oferta Especial para o Upsell (Opcional)", type: "text", placeholder: "Ex: Desconto exclusivo para clientes, B\xF4nus adicional", tooltip: "Alguma condi\xE7\xE3o especial para esta oferta?" },
    { name: "linkToUpsellOffer", label: "Link para a Oferta de Upsell *", type: "text", placeholder: "https://...", tooltip: "Onde o cliente pode ver e adquirir a nova oferta?", required: true }
  ] },
  { key: "postlaunch_social_post_student_results", label: "Post Social: Resultados de Alunos/Clientes", phase: "post_launch", category: "Posts Redes Sociais (P\xF3s-Lan\xE7amento)", description: "Compartilhe o sucesso dos seus clientes com posts de resultados e depoimentos.", fields: [
    { name: "customerNameOrInitials", label: "Nome/Iniciais do Cliente (com permiss\xE3o) *", type: "text", placeholder: "Ex: Maria S., J.P.", tooltip: "Identifica\xE7\xE3o do cliente que obteve o resultado.", required: true },
    { name: "resultAchieved", label: "Principal Resultado Alcan\xE7ado pelo Cliente *", type: "textarea", placeholder: 'Ex: "Aumentou as vendas em 50%", "Conseguiu economizar R$500 por m\xEAs"', tooltip: "Qual foi a conquista espec\xEDfica do cliente?", required: true },
    { name: "productUsed", label: "Produto/Servi\xE7o Utilizado para Alcan\xE7ar o Resultado", type: "text", placeholder: "Ex: Curso de Finan\xE7as Pessoais", tooltip: "Qual dos seus produtos/servi\xE7os ajudou o cliente?" },
    { name: "testimonialQuote", label: "Cita\xE7\xE3o Curta do Depoimento (Opcional)", type: "text", placeholder: 'Ex: "Este curso mudou minha vida!"', tooltip: "Uma frase impactante do cliente." },
    { name: "callToActionRelated", label: "Chamada para A\xE7\xE3o Relacionada", type: "text", placeholder: 'Ex: "Quer resultados assim? Conhe\xE7a nosso m\xE9todo!", "Inspire-se e comece sua jornada!"', tooltip: "Como conectar este resultado a uma a\xE7\xE3o do p\xFAblico?" }
  ] }
];

// server/db.ts
dotenv.config();
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL n\xE3o est\xE1 definida nas vari\xE1veis de ambiente.");
}
var pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false
});
var db = drizzle(pool, { schema: schema_exports });

// server/routes.ts
import express from "express";
import { createServer } from "http";

// server/storage.ts
import { eq, count, sum, desc, and, or, gte, isNull, asc, ilike } from "drizzle-orm";
import bcrypt from "bcrypt";
var chartColors = { palette: ["rgba(75, 192, 192, 1)", "rgba(255, 99, 132, 1)", "rgba(54, 162, 235, 1)", "rgba(255, 206, 86, 1)", "rgba(153, 102, 255, 1)", "rgba(255, 159, 64, 1)", "rgba(200, 200, 200, 1)"], background: ["rgba(75, 192, 192, 0.2)", "rgba(255, 99, 132, 0.2)", "rgba(54, 162, 235, 0.2)", "rgba(255, 206, 86, 0.2)", "rgba(153, 102, 255, 0.2)", "rgba(255, 159, 64, 0.2)", "rgba(200, 200, 200, 0.2)"] };
function generateSimulatedLineChartData(label, startValue, countNum, maxFluctuation, color) {
  const dataPoints = [];
  const labels = [];
  let currentValue = startValue;
  for (let i = 0; i < countNum; i++) {
    labels.push(`Dia ${i + 1}`);
    dataPoints.push(Math.round(currentValue));
    currentValue += Math.random() * maxFluctuation * 2 - maxFluctuation;
    if (currentValue < 0) currentValue = 0;
  }
  return { labels, datasets: [{ label, data: dataPoints, borderColor: color, backgroundColor: color.replace("1)", "0.2)"), fill: true, tension: 0.4 }] };
}
function generateSimulatedBarChartData(label, categories, baseValue, maxFluctuation, colors) {
  const dataPoints = categories.map(() => Math.round(baseValue + Math.random() * maxFluctuation * 2 - maxFluctuation));
  return { labels: categories, datasets: [{ label, data: dataPoints, backgroundColor: colors }] };
}
function generateSimulatedDoughnutChartData(chartLabels, baseValue, maxFluctuation, colors) {
  const dataPoints = chartLabels.map(() => Math.round(baseValue + Math.random() * maxFluctuation * 2 - maxFluctuation));
  return { labels: chartLabels, datasets: [{ data: dataPoints, backgroundColor: colors.map((color) => color.replace("1)", "0.8)")), borderWidth: 0 }] };
}
var DatabaseStorage = class {
  async getUser(id) {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }
  async getUserByUsername(username) {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }
  async getUserByEmail(email) {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }
  async createUser(userData) {
    const passwordToSave = userData.password ? await bcrypt.hash(userData.password, 10) : null;
    const [newUser] = await db.insert(users).values({
      ...userData,
      password: passwordToSave
    }).returning();
    if (!newUser) throw new Error("Falha ao criar usu\xE1rio.");
    return newUser;
  }
  async validatePassword(password, hashedPassword) {
    if (!hashedPassword) {
      return false;
    }
    return bcrypt.compare(password, hashedPassword);
  }
  async getCampaigns(userId, limit) {
    let query = db.select().from(campaigns).where(eq(campaigns.userId, userId)).orderBy(desc(campaigns.createdAt));
    if (limit) {
      return query.limit(limit);
    }
    return query;
  }
  async getCampaign(id, userId) {
    const [campaign] = await db.select().from(campaigns).where(and(eq(campaigns.id, id), eq(campaigns.userId, userId))).limit(1);
    return campaign;
  }
  async createCampaign(campaignData) {
    const [newCampaign] = await db.insert(campaigns).values(campaignData).returning();
    if (!newCampaign) throw new Error("Falha ao criar campanha.");
    return newCampaign;
  }
  async updateCampaign(id, campaignData, userId) {
    const [updatedCampaign] = await db.update(campaigns).set({ ...campaignData, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(campaigns.id, id), eq(campaigns.userId, userId))).returning();
    return updatedCampaign;
  }
  async deleteCampaign(id, userId) {
    const result = await db.delete(campaigns).where(and(eq(campaigns.id, id), eq(campaigns.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
  async getCreatives(userId, campaignId) {
    const conditions = [eq(creatives.userId, userId)];
    if (campaignId !== void 0) {
      conditions.push(campaignId === null ? isNull(creatives.campaignId) : eq(creatives.campaignId, campaignId));
    }
    return db.select().from(creatives).where(and(...conditions)).orderBy(desc(creatives.createdAt));
  }
  async getCreative(id, userId) {
    const [creative] = await db.select().from(creatives).where(and(eq(creatives.id, id), eq(creatives.userId, userId))).limit(1);
    return creative;
  }
  async createCreative(creativeData) {
    const [newCreative] = await db.insert(creatives).values(creativeData).returning();
    if (!newCreative) throw new Error("Falha ao criar criativo.");
    return newCreative;
  }
  async updateCreative(id, creativeData, userId) {
    const [updatedCreative] = await db.update(creatives).set({ ...creativeData, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(creatives.id, id), eq(creatives.userId, userId))).returning();
    return updatedCreative;
  }
  async deleteCreative(id, userId) {
    const result = await db.delete(creatives).where(and(eq(creatives.id, id), eq(creatives.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
  async getMetricsForCampaign(campaignId, userId) {
    return db.select().from(metrics).where(eq(metrics.campaignId, campaignId)).orderBy(desc(metrics.date));
  }
  async createMetric(metricData) {
    const [newMetric] = await db.insert(metrics).values(metricData).returning();
    if (!newMetric) throw new Error("Falha ao criar m\xE9trica.");
    return newMetric;
  }
  async getMessages(userId, contactNumber) {
    const conditions = [eq(whatsappMessages.userId, userId)];
    if (contactNumber) {
      conditions.push(eq(whatsappMessages.contactNumber, contactNumber));
    }
    return db.select().from(whatsappMessages).where(and(...conditions)).orderBy(asc(whatsappMessages.timestamp));
  }
  async createMessage(messageData) {
    const [newMessage] = await db.insert(whatsappMessages).values(messageData).returning();
    if (!newMessage) throw new Error("Falha ao criar mensagem.");
    return newMessage;
  }
  async markMessageAsRead(id, userId) {
    const result = await db.update(whatsappMessages).set({ isRead: true }).where(and(eq(whatsappMessages.id, id), eq(whatsappMessages.userId, userId), eq(whatsappMessages.isRead, false)));
    return (result.rowCount ?? 0) > 0;
  }
  async getContacts(userId) {
    const allMessages = await db.select().from(whatsappMessages).where(eq(whatsappMessages.userId, userId)).orderBy(desc(whatsappMessages.timestamp));
    const contactsMap = /* @__PURE__ */ new Map();
    for (const msg of allMessages) {
      if (!contactsMap.has(msg.contactNumber)) {
        contactsMap.set(msg.contactNumber, { contactNumber: msg.contactNumber, contactName: msg.contactName || null, lastMessage: msg.message, timestamp: new Date(msg.timestamp), unreadCount: 0 });
      }
      const contact = contactsMap.get(msg.contactNumber);
      if (!msg.isRead && msg.direction === "incoming") {
        contact.unreadCount++;
      }
    }
    return Array.from(contactsMap.values()).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
  async getCopies(userId, campaignId, phase, purposeKey, searchTerm) {
    const conditions = [eq(copies.userId, userId)];
    if (campaignId !== void 0) {
      conditions.push(campaignId === null ? isNull(copies.campaignId) : eq(copies.campaignId, campaignId));
    }
    if (phase && phase !== "all") {
      conditions.push(eq(copies.launchPhase, phase));
    }
    if (purposeKey && purposeKey !== "all") {
      conditions.push(eq(copies.purposeKey, purposeKey));
    }
    if (searchTerm && searchTerm.trim() !== "") {
      const searchPattern = `%${searchTerm.toLowerCase()}%`;
      conditions.push(or(ilike(copies.title, searchPattern), ilike(copies.content, searchPattern)));
    }
    return db.select().from(copies).where(and(...conditions)).orderBy(desc(copies.createdAt));
  }
  async createCopy(copyData) {
    const [newCopy] = await db.insert(copies).values(copyData).returning();
    if (!newCopy) throw new Error("Falha ao salvar a copy.");
    return newCopy;
  }
  async updateCopy(id, copyData, userId) {
    const [updatedCopy] = await db.update(copies).set({ ...copyData, lastUpdatedAt: /* @__PURE__ */ new Date() }).where(and(eq(copies.id, id), eq(copies.userId, userId))).returning();
    return updatedCopy;
  }
  async deleteCopy(id, userId) {
    const result = await db.delete(copies).where(and(eq(copies.id, id), eq(copies.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
  async getAlerts(userId, onlyUnread) {
    const conditions = [eq(alerts.userId, userId)];
    if (onlyUnread) {
      conditions.push(eq(alerts.isRead, false));
    }
    return db.select().from(alerts).where(and(...conditions)).orderBy(desc(alerts.createdAt));
  }
  async createAlert(alertData) {
    const [newAlert] = await db.insert(alerts).values(alertData).returning();
    if (!newAlert) throw new Error("Falha ao criar alerta.");
    return newAlert;
  }
  async markAlertAsRead(id, userId) {
    const result = await db.update(alerts).set({ isRead: true }).where(and(eq(alerts.id, id), eq(alerts.userId, userId), eq(alerts.isRead, false)));
    return (result.rowCount ?? 0) > 0;
  }
  async getBudgets(userId, campaignId) {
    const conditions = [eq(budgets.userId, userId)];
    if (campaignId !== void 0) {
      conditions.push(campaignId === null ? isNull(budgets.campaignId) : eq(budgets.campaignId, campaignId));
    }
    return db.select().from(budgets).where(and(...conditions)).orderBy(desc(budgets.createdAt));
  }
  async createBudget(budgetData) {
    const [newBudget] = await db.insert(budgets).values(budgetData).returning();
    if (!newBudget) throw new Error("Falha ao criar or\xE7amento.");
    return newBudget;
  }
  async updateBudget(id, budgetData, userId) {
    const [updatedBudget] = await db.update(budgets).set(budgetData).where(and(eq(budgets.id, id), eq(budgets.userId, userId))).returning();
    return updatedBudget;
  }
  async getLandingPages(userId) {
    return db.select().from(landingPages).where(eq(landingPages.userId, userId)).orderBy(desc(landingPages.createdAt));
  }
  async getLandingPage(id, userId) {
    const [lp] = await db.select().from(landingPages).where(and(eq(landingPages.id, id), eq(landingPages.userId, userId))).limit(1);
    return lp;
  }
  async getLandingPageBySlug(slug) {
    const [lp] = await db.select().from(landingPages).where(eq(landingPages.slug, slug)).limit(1);
    return lp;
  }
  async getLandingPageByStudioProjectId(studioProjectId, userId) {
    const [lp] = await db.select().from(landingPages).where(and(eq(landingPages.studioProjectId, studioProjectId), eq(landingPages.userId, userId))).limit(1);
    return lp;
  }
  async createLandingPage(lpData) {
    const [newLP] = await db.insert(landingPages).values(lpData).returning();
    if (!newLP) throw new Error("Falha ao criar landing page.");
    return newLP;
  }
  async updateLandingPage(id, lpData, userId) {
    const [updatedLP] = await db.update(landingPages).set({ ...lpData, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(landingPages.id, id), eq(landingPages.userId, userId))).returning();
    return updatedLP;
  }
  async deleteLandingPage(id, userId) {
    const result = await db.delete(landingPages).where(and(eq(landingPages.id, id), eq(landingPages.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
  async createChatSession(userId, title = "Nova Conversa") {
    const [newSession] = await db.insert(chatSessions).values({ userId, title, createdAt: /* @__PURE__ */ new Date(), updatedAt: /* @__PURE__ */ new Date() }).returning();
    if (!newSession) throw new Error("Falha ao criar sess\xE3o de chat.");
    return newSession;
  }
  async getChatSession(sessionId, userId) {
    const [session] = await db.select().from(chatSessions).where(and(eq(chatSessions.id, sessionId), eq(chatSessions.userId, userId))).limit(1);
    return session;
  }
  async getChatSessions(userId) {
    return db.select().from(chatSessions).where(eq(chatSessions.userId, userId)).orderBy(desc(chatSessions.updatedAt));
  }
  async updateChatSessionTitle(sessionId, userId, newTitle) {
    const [updatedSession] = await db.update(chatSessions).set({ title: newTitle, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(chatSessions.id, sessionId), eq(chatSessions.userId, userId))).returning();
    return updatedSession;
  }
  async deleteChatSession(sessionId, userId) {
    const result = await db.delete(chatSessions).where(and(eq(chatSessions.id, sessionId), eq(chatSessions.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
  async addChatMessage(messageData) {
    const [newMessage] = await db.insert(chatMessages).values({ ...messageData, timestamp: /* @__PURE__ */ new Date() }).returning();
    if (!newMessage) throw new Error("Falha ao adicionar mensagem.");
    await db.update(chatSessions).set({ updatedAt: /* @__PURE__ */ new Date() }).where(eq(chatSessions.id, messageData.sessionId));
    return newMessage;
  }
  async getChatMessages(sessionId, userId) {
    const sessionExists = await db.query.chatSessions.findFirst({ where: and(eq(chatSessions.id, sessionId), eq(chatSessions.userId, userId)) });
    if (!sessionExists) return [];
    return db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId)).orderBy(asc(chatMessages.timestamp));
  }
  async getDashboardData(userId, timeRange = "30d") {
    const now = /* @__PURE__ */ new Date();
    let startDate = /* @__PURE__ */ new Date();
    if (timeRange === "7d") startDate.setDate(now.getDate() - 7);
    else startDate.setDate(now.getDate() - 30);
    const metricsTimeCondition = and(eq(metrics.userId, userId), gte(metrics.date, startDate));
    const [activeCampaignsResult] = await db.select({ count: count() }).from(campaigns).where(and(eq(campaigns.userId, userId), eq(campaigns.status, "active")));
    const [totalSpentResult] = await db.select({ total: sum(budgets.spentAmount) }).from(budgets).where(eq(budgets.userId, userId));
    const [totalConversionsResult] = await db.select({ total: sum(metrics.conversions) }).from(metrics).where(metricsTimeCondition);
    const [totalRevenueResult] = await db.select({ total: sum(metrics.revenue) }).from(metrics).where(metricsTimeCondition);
    const [totalCostResult] = await db.select({ total: sum(metrics.cost) }).from(metrics).where(metricsTimeCondition);
    const [totalImpressionsResult] = await db.select({ total: sum(metrics.impressions) }).from(metrics).where(metricsTimeCondition);
    const [totalClicksResult] = await db.select({ total: sum(metrics.clicks) }).from(metrics).where(metricsTimeCondition);
    const totalCost = parseFloat(String(totalCostResult?.total || "0")) || 0;
    const totalRevenue = parseFloat(String(totalRevenueResult?.total || "0")) || 0;
    const clicks = parseFloat(String(totalClicksResult?.total || "0")) || 0;
    const impressions = parseFloat(String(totalImpressionsResult?.total || "0")) || 0;
    const metricsData = {
      activeCampaigns: activeCampaignsResult?.count || 0,
      totalSpent: parseFloat(String(totalSpentResult?.total || "0")) || 0,
      conversions: parseFloat(String(totalConversionsResult?.total || "0")) || 0,
      avgROI: totalCost > 0 ? parseFloat(((totalRevenue - totalCost) / totalCost * 100).toFixed(2)) : 0,
      impressions,
      clicks,
      ctr: clicks > 0 && impressions > 0 ? parseFloat((clicks / impressions * 100).toFixed(2)) : 0,
      cpc: clicks > 0 && totalCost > 0 ? parseFloat((totalCost / clicks).toFixed(2)) : 0,
      totalCostPeriod: totalCost
    };
    const recentCampaigns = await this.getCampaigns(userId, 3);
    return {
      metrics: metricsData,
      recentCampaigns,
      alertCount: (await db.select({ count: count() }).from(alerts).where(and(eq(alerts.userId, userId), eq(alerts.isRead, false))))[0]?.count || 0,
      trends: { campaignsChange: Math.random() * 20 - 10, spentChange: Math.random() * 20 - 10, conversionsChange: Math.random() * 30 - 15, roiChange: Math.random() * 10 - 5 },
      timeSeriesData: generateSimulatedLineChartData("Desempenho Geral", 1e3, 30, 50, chartColors.palette[0]),
      channelPerformanceData: generateSimulatedDoughnutChartData(["Meta", "Google", "LinkedIn"], 20, 10, chartColors.palette),
      conversionData: generateSimulatedLineChartData("Convers\xF5es", 200, 30, 30, chartColors.palette[1]),
      roiData: generateSimulatedBarChartData("ROI (%)", ["Meta", "Google", "LinkedIn"], 250, 100, chartColors.palette)
    };
  }
  async getFunnels(userId, campaignId) {
    return db.query.funnels.findMany({ where: (funnels2, { eq: eq3, and: and2, isNull: isNull2 }) => and2(eq3(funnels2.userId, userId), campaignId !== void 0 ? campaignId === null ? isNull2(funnels2.campaignId) : eq3(funnels2.campaignId, campaignId) : void 0), with: { stages: { orderBy: [asc(funnelStages.order)] } }, orderBy: [desc(funnels.createdAt)] });
  }
  async getFunnel(id, userId) {
    return db.query.funnels.findFirst({ where: and(eq(funnels.id, id), eq(funnels.userId, userId)), with: { stages: { orderBy: [asc(funnelStages.order)] } } });
  }
  async createFunnel(funnelData) {
    const [newFunnel] = await db.insert(funnels).values(funnelData).returning();
    return newFunnel;
  }
  async updateFunnel(id, funnelData, userId) {
    const [updatedFunnel] = await db.update(funnels).set({ ...funnelData, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(funnels.id, id), eq(funnels.userId, userId))).returning();
    return updatedFunnel;
  }
  async deleteFunnel(id, userId) {
    const result = await db.delete(funnels).where(and(eq(funnels.id, id), eq(funnels.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
  async getFunnelStages(funnelId, userId) {
    const funnelOwner = await db.query.funnels.findFirst({ columns: { id: true }, where: and(eq(funnels.id, funnelId), eq(funnels.userId, userId)) });
    if (!funnelOwner) return [];
    return db.select().from(funnelStages).where(eq(funnelStages.funnelId, funnelId)).orderBy(asc(funnelStages.order), desc(funnelStages.createdAt));
  }
  async createFunnelStage(stageData) {
    const [newStage] = await db.insert(funnelStages).values(stageData).returning();
    return newStage;
  }
  async updateFunnelStage(id, stageData, userId) {
    const [updatedStage] = await db.update(funnelStages).set({ ...stageData, updatedAt: /* @__PURE__ */ new Date() }).where(eq(funnelStages.id, id)).returning();
    return updatedStage;
  }
  async deleteFunnelStage(id, userId) {
    const result = await db.delete(funnelStages).where(eq(funnelStages.id, id));
    return (result.rowCount ?? 0) > 0;
  }
  async getActiveFlow(userId) {
    const [activeFlow] = await db.select().from(flows).where(and(eq(flows.userId, userId), eq(flows.status, "active"))).orderBy(desc(flows.updatedAt)).limit(1);
    return activeFlow;
  }
  async getFlows(userId, campaignId) {
    const conditions = [eq(flows.userId, userId)];
    if (campaignId !== void 0) {
      conditions.push(campaignId === null ? isNull(flows.campaignId) : eq(flows.campaignId, campaignId));
    }
    return db.select().from(flows).where(and(...conditions)).orderBy(desc(flows.createdAt));
  }
  async getFlow(id, userId) {
    const [flow] = await db.select().from(flows).where(and(eq(flows.id, id), eq(flows.userId, userId))).limit(1);
    return flow;
  }
  async createFlow(flowData) {
    const [newFlow] = await db.insert(flows).values(flowData).returning();
    console.log("[DB_CREATE_FLOW] Fluxo criado no banco:", JSON.stringify(newFlow));
    return newFlow;
  }
  async updateFlow(id, flowData, userId) {
    const dataToSet = {
      ...flowData,
      updatedAt: /* @__PURE__ */ new Date()
    };
    const [updatedFlow] = await db.update(flows).set(dataToSet).where(and(eq(flows.id, id), eq(flows.userId, userId))).returning();
    console.log("[DB_UPDATE_FLOW] Fluxo atualizado no banco. Retorno:", JSON.stringify(updatedFlow));
    return updatedFlow;
  }
  async deleteFlow(id, userId) {
    const result = await db.delete(flows).where(and(eq(flows.id, id), eq(flows.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
};
var storage = new DatabaseStorage();

// server/routes.ts
import jwt from "jsonwebtoken";
import multer from "multer";
import path4 from "path";
import fs3 from "fs";
import axios from "axios";
import { ZodError } from "zod";
import { OAuth2Client } from "google-auth-library";
import { eq as eq2 } from "drizzle-orm";

// server/config.ts
import path2 from "path";
import { fileURLToPath } from "node:url";

// server/logger.ts
import pino from "pino";
import fs from "fs";
import path from "path";
var logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}
var logFilePath = path.join(logsDir, "app.log");
var logger = pino({
  level: process.env.LOG_LEVEL || "info",
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => {
      return { level: label.toUpperCase() };
    }
  }
}, pino.multistream([
  // Stream para console (desenvolvimento)
  {
    level: "info",
    stream: pino.destination({
      dest: 1,
      // stdout
      sync: false
    })
  },
  // Stream para arquivo único (histórico completo)
  {
    level: "debug",
    stream: pino.destination({
      dest: logFilePath,
      sync: false,
      mkdir: true
    })
  }
]));
function appLog(message, context = "APP", data) {
  const logData = {
    context,
    message,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...data && { data }
  };
  logger.info(logData);
}
function appError(message, error, context = "ERROR") {
  const logData = {
    context,
    message,
    error: {
      message: error?.message || error,
      stack: error?.stack,
      name: error?.name
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  logger.error(logData);
}
function appWarn(message, context = "WARN", data) {
  const logData = {
    context,
    message,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...data && { data }
  };
  logger.warn(logData);
}
appLog("Sistema de logs inicializado", "LOGGER", {
  logFile: logFilePath,
  level: process.env.LOG_LEVEL || "info"
});

// server/api-rotation.ts
var APIRotationService = class _APIRotationService {
  constructor() {
    this.rotationCounters = /* @__PURE__ */ new Map();
    this.failedKeys = /* @__PURE__ */ new Map();
    this.lastRotationTime = /* @__PURE__ */ new Map();
  }
  static getInstance() {
    if (!_APIRotationService.instance) {
      _APIRotationService.instance = new _APIRotationService();
    }
    return _APIRotationService.instance;
  }
  /**
   * Obtém todas as chaves de API disponíveis para um prefixo
   * @param prefix Prefixo da variável de ambiente (ex: 'JWT_SECRET', 'OPENROUTER_API_KEY')
   * @returns Array de chaves disponíveis
   */
  getAvailableKeys(prefix) {
    const keys = [];
    const mainKey = process.env[prefix];
    if (mainKey && mainKey.trim()) {
      keys.push(mainKey.trim());
    }
    let index = 1;
    while (true) {
      const key = process.env[`${prefix}_${index}`];
      if (!key || !key.trim()) {
        break;
      }
      keys.push(key.trim());
      index++;
    }
    const failedSet = this.failedKeys.get(prefix) || /* @__PURE__ */ new Set();
    const validKeys = keys.filter((key) => !failedSet.has(key));
    if (validKeys.length === 0 && keys.length > 0) {
      appWarn(`Todas as chaves ${prefix} falharam, limpando lista de falhas`, "API_ROTATION");
      this.failedKeys.delete(prefix);
      return keys;
    }
    return validKeys;
  }
  /**
   * Obtém a próxima chave de API na rotação
   * @param prefix Prefixo da variável de ambiente
   * @returns Próxima chave disponível ou null se nenhuma disponível
   */
  getNextKey(prefix) {
    const availableKeys = this.getAvailableKeys(prefix);
    if (availableKeys.length === 0) {
      appError(`Nenhuma chave dispon\xEDvel para ${prefix}`, new Error("No keys available"), "API_ROTATION");
      return null;
    }
    const currentIndex = this.rotationCounters.get(prefix) || 0;
    const nextIndex = currentIndex % availableKeys.length;
    this.rotationCounters.set(prefix, nextIndex + 1);
    this.lastRotationTime.set(prefix, Date.now());
    const selectedKey = availableKeys[nextIndex];
    appLog(`Chave selecionada para ${prefix}`, "API_ROTATION", {
      keyIndex: nextIndex + 1,
      totalKeys: availableKeys.length,
      keyPreview: selectedKey.substring(0, 8) + "..."
    });
    return selectedKey;
  }
  /**
   * Marca uma chave como falhada temporariamente
   * @param prefix Prefixo da variável de ambiente
   * @param key Chave que falhou
   * @param duration Duração em ms para manter a chave como falhada (padrão: 5 minutos)
   */
  markKeyAsFailed(prefix, key, duration = 5 * 60 * 1e3) {
    if (!this.failedKeys.has(prefix)) {
      this.failedKeys.set(prefix, /* @__PURE__ */ new Set());
    }
    this.failedKeys.get(prefix).add(key);
    appWarn(`Chave marcada como falhada para ${prefix}`, "API_ROTATION", {
      keyPreview: key.substring(0, 8) + "...",
      durationMs: duration
    });
    setTimeout(() => {
      const failedSet = this.failedKeys.get(prefix);
      if (failedSet) {
        failedSet.delete(key);
        appLog(`Chave reabilitada para ${prefix}`, "API_ROTATION", {
          keyPreview: key.substring(0, 8) + "..."
        });
      }
    }, duration);
  }
  /**
   * Obtém estatísticas da rotação
   * @param prefix Prefixo da variável de ambiente
   */
  getRotationStats(prefix) {
    const allKeys = this.getAvailableKeys(prefix);
    const failedSet = this.failedKeys.get(prefix) || /* @__PURE__ */ new Set();
    return {
      totalKeys: allKeys.length + failedSet.size,
      availableKeys: allKeys.length,
      failedKeys: failedSet.size,
      currentIndex: this.rotationCounters.get(prefix) || 0,
      lastRotation: this.lastRotationTime.get(prefix) || null
    };
  }
  /**
   * Força a rotação para a próxima chave
   * @param prefix Prefixo da variável de ambiente
   */
  forceRotation(prefix) {
    const currentCounter = this.rotationCounters.get(prefix) || 0;
    this.rotationCounters.set(prefix, currentCounter + 1);
    return this.getNextKey(prefix);
  }
  /**
   * Limpa todas as chaves falhadas para um prefixo
   * @param prefix Prefixo da variável de ambiente
   */
  clearFailedKeys(prefix) {
    this.failedKeys.delete(prefix);
    appLog(`Lista de chaves falhadas limpa para ${prefix}`, "API_ROTATION");
  }
  /**
   * Obtém todas as estatísticas de rotação
   */
  getAllStats() {
    const stats = {};
    const knownPrefixes = [
      "JWT_SECRET",
      "OPENROUTER_API_KEY",
      "GOOGLE_API_KEY",
      "META_ACCESS_TOKEN",
      "SHOPIFY_API_KEY",
      "HOTMART_CLIENT_SECRET"
    ];
    for (const prefix of knownPrefixes) {
      const prefixStats = this.getRotationStats(prefix);
      if (prefixStats.totalKeys > 0) {
        stats[prefix] = prefixStats;
      }
    }
    return stats;
  }
};
var apiRotation = APIRotationService.getInstance();
var getJWTSecret = () => apiRotation.getNextKey("JWT_SECRET");
var getOpenRouterKey = () => apiRotation.getNextKey("OPENROUTER_API_KEY");
var getGoogleAPIKey = () => apiRotation.getNextKey("GOOGLE_API_KEY");
var markOpenRouterKeyFailed = (key) => apiRotation.markKeyAsFailed("OPENROUTER_API_KEY", key);
var markGoogleAPIKeyFailed = (key) => apiRotation.markKeyAsFailed("GOOGLE_API_KEY", key);
appLog("Sistema de rota\xE7\xE3o de APIs inicializado", "API_ROTATION", {
  stats: apiRotation.getAllStats()
});

// server/config.ts
var AI_MODEL = process.env.AI_MODEL || "x-ai/grok-4-fast:free";
var OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
var PORT = process.env.PORT || 8e3;
var GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
var getJWTSecretKey = () => getJWTSecret() || "sua-chave-secreta-super-segura-para-jwt";
var getOpenRouterAPIKey = () => getOpenRouterKey() || "";
var getGoogleDriveAPIKey = () => getGoogleAPIKey() || "";
var JWT_SECRET = getJWTSecretKey();
var OPENROUTER_API_KEY = getOpenRouterAPIKey();
var GOOGLE_API_KEY = getGoogleDriveAPIKey();
var APP_BASE_URL = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
var __filename = fileURLToPath(import.meta.url);
var __dirname = path2.dirname(__filename);
var PROJECT_ROOT = path2.resolve(__dirname, "..");
var UPLOADS_DIR_NAME = "uploads";
var UPLOADS_PATH = path2.join(PROJECT_ROOT, UPLOADS_DIR_NAME);

// server/openrouter.ts
var OpenRouterService = class {
  constructor() {
    this.model = AI_MODEL;
    this.baseUrl = OPENROUTER_BASE_URL;
  }
  getCurrentAPIKey() {
    const apiKey = getOpenRouterAPIKey();
    if (!apiKey) {
      throw new Error("Nenhuma chave OpenRouter dispon\xEDvel");
    }
    return apiKey;
  }
  async generateContent(prompt, systemPrompt) {
    let currentApiKey = null;
    try {
      currentApiKey = this.getCurrentAPIKey();
      const messages = [];
      if (systemPrompt) {
        messages.push({
          role: "system",
          content: systemPrompt
        });
      }
      messages.push({
        role: "user",
        content: prompt
      });
      appLog("Enviando requisi\xE7\xE3o para OpenRouter", "OPENROUTER", {
        model: this.model,
        messagesCount: messages.length,
        keyPreview: currentApiKey.substring(0, 8) + "..."
      });
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${currentApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:8000",
          "X-Title": "MktSet28 - Marketing Automation"
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: 0.7,
          max_tokens: 2e3,
          top_p: 1,
          frequency_penalty: 0,
          presence_penalty: 0
        })
      });
      if (!response.ok) {
        const errorText = await response.text();
        if (response.status === 401 || response.status === 429 || response.status === 403) {
          markOpenRouterKeyFailed(currentApiKey);
          appError(`Chave OpenRouter falhada (${response.status})`, new Error(errorText), "OPENROUTER");
          return this.generateContent(prompt, systemPrompt);
        }
        throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
      }
      const data = await response.json();
      if (!data.choices || data.choices.length === 0) {
        throw new Error("Nenhuma resposta recebida da OpenRouter API");
      }
      const content = data.choices[0].message.content;
      appLog("Resposta recebida da OpenRouter", "OPENROUTER", {
        model: this.model,
        tokensUsed: data.usage?.total_tokens || 0,
        responseLength: content.length,
        keyPreview: currentApiKey.substring(0, 8) + "..."
      });
      return content;
    } catch (error) {
      if (currentApiKey && error instanceof Error && (error.message.includes("401") || error.message.includes("429") || error.message.includes("403"))) {
        markOpenRouterKeyFailed(currentApiKey);
      }
      appError("Erro ao gerar conte\xFAdo com OpenRouter", error, "OPENROUTER");
      throw error;
    }
  }
  async generateCopy(produto, fase, tom, publico, objetivo) {
    const systemPrompt = `Voc\xEA \xE9 um especialista em copywriting e marketing digital. 
    Crie copies persuasivas e eficazes baseadas nos par\xE2metros fornecidos.
    Sempre responda em portugu\xEAs brasileiro.
    Seja criativo, persuasivo e focado na convers\xE3o.`;
    const prompt = `
    Crie uma copy para:
    - Produto/Servi\xE7o: ${produto}
    - Fase do lan\xE7amento: ${fase}
    - Tom de voz: ${tom}
    - P\xFAblico-alvo: ${publico}
    - Objetivo: ${objetivo}

    A copy deve ser:
    - Persuasiva e envolvente
    - Adequada \xE0 fase do lan\xE7amento
    - Com o tom de voz especificado
    - Direcionada ao p\xFAblico-alvo
    - Focada no objetivo definido

    Formate a resposta de forma clara e pronta para uso.
    `;
    return this.generateContent(prompt, systemPrompt);
  }
  async generateChatResponse(message, context) {
    const systemPrompt = `Voc\xEA \xE9 um assistente especializado em marketing digital e automa\xE7\xE3o. 
    Ajude o usu\xE1rio com estrat\xE9gias de marketing, cria\xE7\xE3o de campanhas, automa\xE7\xE3o de WhatsApp, 
    an\xE1lise de m\xE9tricas e otimiza\xE7\xE3o de convers\xF5es.
    Sempre responda em portugu\xEAs brasileiro de forma clara e pr\xE1tica.`;
    const prompt = context ? `Contexto: ${context}

Pergunta: ${message}` : message;
    return this.generateContent(prompt, systemPrompt);
  }
};
var openRouterService = new OpenRouterService();

// server/services/whatsapp-connection.service.ts
import baileys, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
  Browsers,
  isJidBroadcast
} from "@whiskeysockets/baileys";
import pino3 from "pino";
import fs2 from "node:fs";
import path3 from "node:path";
import QRCode from "qrcode";

// server/flow-executor.ts
import pino2 from "pino";
var logger2 = pino2({ level: "debug" }).child({ module: "FlowExecutor" });
var contactStates = /* @__PURE__ */ new Map();
function findStartNodeId(elements) {
  if (!elements.nodes || elements.nodes.length === 0) return null;
  const targetNodeIds = new Set(elements.edges.map((edge) => edge.target));
  const startNode = elements.nodes.find((node) => !targetNodeIds.has(node.id));
  return startNode ? startNode.id : null;
}
function findNextNodeId(elements, sourceNodeId, sourceHandleId = "source-bottom") {
  const edge = elements.edges.find((e) => e.source === sourceNodeId && e.sourceHandle === sourceHandleId);
  return edge ? edge.target : null;
}
async function executeNode(userId, contactJid, node, state, whatsappService, flow) {
  logger2.info({ userId, contactJid, nodeType: node.type, nodeId: node.id }, "Executando n\xF3.");
  state.currentNodeId = node.id;
  state.waitingForInput = false;
  contactStates.set(contactJid, state);
  let nextNodeId = null;
  switch (node.type) {
    case "textMessage":
      const textMessageData = node.data;
      if (textMessageData && typeof textMessageData.text === "string") {
        await whatsappService.sendMessage(contactJid, { text: textMessageData.text });
      }
      nextNodeId = findNextNodeId(flow.elements, node.id);
      break;
    // ✅ CORREÇÃO: Implementação do nó "Aguardar Input"
    case "waitInput":
      const waitInputData = node.data;
      if (waitInputData.message) {
        await whatsappService.sendMessage(contactJid, { text: waitInputData.message });
      }
      state.waitingForInput = true;
      state.variableToSave = waitInputData.variableName || "userInput";
      contactStates.set(contactJid, state);
      break;
    default:
      logger2.warn({ nodeType: node.type, nodeId: node.id }, "Tipo de n\xF3 n\xE3o implementado na execu\xE7\xE3o.");
      break;
  }
  if (nextNodeId) {
    const nextNode = flow.elements.nodes.find((n) => n.id === nextNodeId);
    if (nextNode) {
      await executeNode(userId, contactJid, nextNode, state, whatsappService, flow);
    } else {
      logger2.warn({ flowId: flow.id, nextNodeId }, "Pr\xF3ximo n\xF3 n\xE3o encontrado no fluxo.");
    }
  }
}
async function processIncomingMessage(userId, contactJid, message, whatsappService) {
  try {
    const messageText = message.message?.conversation || message.message?.extendedTextMessage?.text || "";
    let currentState = contactStates.get(contactJid);
    const activeFlow = await storage.getActiveFlow(userId);
    if (!activeFlow || !activeFlow.elements) {
      logger2.warn({ userId, contactJid }, "Nenhum fluxo ativo ou com elementos encontrado.");
      return;
    }
    if (currentState && currentState.flowId !== activeFlow.id) {
      currentState = void 0;
    }
    if (currentState && currentState.waitingForInput) {
      logger2.info({ userId, contactJid, variable: currentState.variableToSave, value: messageText }, "Input do usu\xE1rio recebido e salvo.");
      currentState.variables[currentState.variableToSave] = messageText;
      currentState.waitingForInput = false;
      const lastNodeId = currentState.currentNodeId;
      const nextNodeId = findNextNodeId(activeFlow.elements, lastNodeId, "source-received");
      if (nextNodeId) {
        const nextNode = activeFlow.elements.nodes.find((n) => n.id === nextNodeId);
        if (nextNode) {
          await executeNode(userId, contactJid, nextNode, currentState, whatsappService, activeFlow);
        }
      } else {
        logger2.info({ flowId: activeFlow.id }, "Fim do fluxo ap\xF3s input do usu\xE1rio.");
      }
    } else {
      const startNodeId = findStartNodeId(activeFlow.elements);
      if (!startNodeId) {
        logger2.error({ flowId: activeFlow.id }, "Fluxo ativo n\xE3o possui um n\xF3 inicial definido.");
        return;
      }
      const newState = {
        flowId: activeFlow.id,
        currentNodeId: startNodeId,
        variables: {},
        waitingForInput: false,
        lastMessageTimestamp: Date.now()
      };
      const startNode = activeFlow.elements.nodes.find((n) => n.id === startNodeId);
      if (startNode) {
        await executeNode(userId, contactJid, startNode, newState, whatsappService, activeFlow);
      }
    }
  } catch (error) {
    logger2.error({ userId, contactJid, error }, "Erro geral ao processar mensagem no motor de fluxo.");
  }
}

// server/services/whatsapp-connection.service.ts
var makeWASocket = baileys.default;
var SESSIONS_DIR = path3.join(process.cwd(), "server", "sessions");
if (!fs2.existsSync(SESSIONS_DIR)) {
  fs2.mkdirSync(SESSIONS_DIR, { recursive: true });
}
var logger3 = pino3({ level: "debug" }).child({ class: "WhatsappConnectionService" });
var activeConnections = /* @__PURE__ */ new Map();
var WhatsappConnectionService = class {
  constructor(userId) {
    this.sock = null;
    this.userId = userId;
    this.userSessionDir = path3.join(SESSIONS_DIR, `user_${this.userId}`);
    if (!activeConnections.has(userId)) {
      activeConnections.set(userId, { sock: null, statusDetails: { userId: this.userId, status: "disconnected", qrCode: null } });
    }
  }
  updateGlobalStatus(partialUpdate) {
    const existingEntry = activeConnections.get(this.userId) || { sock: this.sock, statusDetails: {} };
    const newStatus = { ...existingEntry.statusDetails, ...partialUpdate, userId: this.userId };
    activeConnections.set(this.userId, { sock: this.sock, statusDetails: newStatus });
    logger3.info({ userId: this.userId, newStatus: newStatus.status, hasQR: !!newStatus.qrCode }, "Global connection status updated");
  }
  async connectToWhatsApp() {
    const existingConnection = activeConnections.get(this.userId);
    if (existingConnection?.sock) {
      logger3.warn({ userId: this.userId }, "Tentativa de conectar com socket j\xE1 existente.");
      return;
    }
    logger3.info({ userId: this.userId }, "Iniciando conex\xE3o com o WhatsApp...");
    this.updateGlobalStatus({ status: "connecting", qrCode: null, lastError: void 0 });
    try {
      if (!fs2.existsSync(this.userSessionDir)) {
        fs2.mkdirSync(this.userSessionDir, { recursive: true });
      }
      const authInfoPath = path3.join(this.userSessionDir, "auth_info_baileys");
      const { state, saveCreds } = await useMultiFileAuthState(authInfoPath);
      const { version } = await fetchLatestBaileysVersion();
      this.sock = makeWASocket({
        version,
        logger: pino3({ level: "warn" }),
        printQRInTerminal: false,
        auth: state,
        browser: Browsers.ubuntu("Chrome"),
        generateHighQualityLinkPreview: true
      });
      activeConnections.set(this.userId, {
        sock: this.sock,
        statusDetails: activeConnections.get(this.userId).statusDetails
      });
      this.sock.ev.on("creds.update", saveCreds);
      this.sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
          try {
            const qrDataURL = await QRCode.toDataURL(qr);
            this.updateGlobalStatus({ status: "qr_code_needed", qrCode: qrDataURL });
          } catch (qrError) {
            this.updateGlobalStatus({ status: "qr_code_needed", qrCode: qr });
          }
        }
        if (connection === "close") {
          this.handleConnectionClose(lastDisconnect);
        } else if (connection === "open") {
          this.handleConnectionOpen();
        } else if (connection === "connecting") {
          this.updateGlobalStatus({ status: "connecting" });
        }
      });
      this.sock.ev.on("messages.upsert", async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe || isJidBroadcast(msg.key.remoteJid || "")) {
          return;
        }
        const contactJid = msg.key.remoteJid;
        await processIncomingMessage(this.userId, contactJid, msg, this);
      });
    } catch (error) {
      logger3.error({ userId: this.userId, error: error.message, stack: error.stack }, "Falha cr\xEDtica ao inicializar o WhatsApp.");
      this.updateGlobalStatus({ status: "error", lastError: `Falha na inicializa\xE7\xE3o: ${error.message}` });
      this.cleanup();
    }
  }
  handleConnectionClose(lastDisconnect) {
    const boomError = lastDisconnect?.error;
    const statusCode = boomError?.output?.statusCode;
    logger3.warn({ userId: this.userId, statusCode, error: boomError?.message }, `Conex\xE3o fechada.`);
    if (statusCode === DisconnectReason.loggedOut) {
      logger3.info(`[User ${this.userId}] Usu\xE1rio deslogado. Limpando sess\xE3o.`);
      this.cleanSessionFiles();
      this.updateGlobalStatus({ status: "disconnected_logged_out", qrCode: null });
    } else if (statusCode === DisconnectReason.restartRequired || statusCode === 515) {
      logger3.info(`[User ${this.userId}] Reinicializa\xE7\xE3o necess\xE1ria (StatusCode: ${statusCode}). Tentando reconectar...`);
      this.updateGlobalStatus({ status: "connecting", qrCode: null });
      this.cleanup();
      setTimeout(() => this.connectToWhatsApp(), 5e3);
      return;
    } else {
      const errorMessage = boomError?.message || "Conex\xE3o perdida";
      this.updateGlobalStatus({ status: "error", lastError: errorMessage });
    }
    this.cleanup();
  }
  handleConnectionOpen() {
    const phone = this.sock?.user?.id?.split(":")[0];
    logger3.info(`[User ${this.userId}] Conex\xE3o aberta com sucesso para: ${phone}`);
    this.updateGlobalStatus({ status: "connected", qrCode: null, connectedPhoneNumber: phone, lastError: void 0 });
  }
  cleanup() {
    const currentStatus = activeConnections.get(this.userId)?.statusDetails;
    this.sock = null;
    if (currentStatus) {
      activeConnections.set(this.userId, { sock: null, statusDetails: currentStatus });
    }
  }
  cleanSessionFiles() {
    try {
      if (fs2.existsSync(this.userSessionDir)) {
        fs2.rmSync(this.userSessionDir, { recursive: true, force: true });
      }
    } catch (error) {
      logger3.error({ userId: this.userId, error: error.message }, "Erro ao limpar arquivos de sess\xE3o.");
    }
  }
  async disconnectWhatsApp() {
    const connection = activeConnections.get(this.userId);
    if (connection?.sock) {
      await connection.sock.logout();
    } else {
      this.cleanSessionFiles();
      this.updateGlobalStatus({ status: "disconnected", qrCode: null });
    }
  }
  static getStatus(userId) {
    return activeConnections.get(userId)?.statusDetails || { userId, status: "disconnected", qrCode: null };
  }
  async sendMessage(jid, messagePayload) {
    const connection = activeConnections.get(this.userId);
    if (!connection?.sock || connection.statusDetails.status !== "connected") {
      throw new Error("WhatsApp n\xE3o conectado.");
    }
    return await connection.sock.sendMessage(jid, messagePayload);
  }
};

// server/mcp_handler.ts
async function getCampaignNameFromMessage(message) {
  try {
    const promptForName = `O usu\xE1rio disse: "${message}". Qual \xE9 o NOME da campanha que ele quer criar? Responda APENAS com o nome da campanha. Se n\xE3o conseguir identificar um nome claro, responda "NOME_NAO_IDENTIFICADO".`;
    const campaignName = await openRouterService.generateContent(promptForName);
    const cleanName = campaignName.trim();
    if (cleanName && cleanName !== "NOME_NAO_IDENTIFICADO" && cleanName.length > 0) {
      return cleanName;
    }
    return null;
  } catch (error) {
    appError("Erro ao extrair nome da campanha", error, "MCP_HANDLER");
    return null;
  }
}
function formatCampaignDetailsForChat(campaign) {
  let details = `Detalhes da Campanha Criada:
  - ID: ${campaign.id}
  - Nome: ${campaign.name}
  - Status: ${campaign.status}`;
  if (campaign.description) details += `
  - Descri\xE7\xE3o: ${campaign.description}`;
  if (campaign.budget !== null && campaign.budget !== void 0) {
    details += `
  - Or\xE7amento: ${campaign.budget}`;
  }
  if (campaign.dailyBudget !== null && campaign.dailyBudget !== void 0) {
    details += `
  - Or\xE7amento Di\xE1rio: ${campaign.dailyBudget}`;
  }
  if (campaign.avgTicket !== null && campaign.avgTicket !== void 0) {
    details += `
  - Ticket M\xE9dio: ${campaign.avgTicket}`;
  }
  if (campaign.startDate) {
    details += `
  - Data de In\xEDcio: ${new Date(campaign.startDate).toLocaleDateString("pt-BR")}`;
  }
  if (campaign.endDate) {
    details += `
  - Data de Fim: ${new Date(campaign.endDate).toLocaleDateString("pt-BR")}`;
  }
  return details;
}
async function handleMCPConversation(userId, message, currentSessionId, attachmentUrl) {
  console.log(`[MCP_HANDLER] User ${userId} disse: "${message || "[Anexo]"}" (Session: ${currentSessionId || "Nova"})`);
  let activeSession;
  if (currentSessionId) {
    const existingSession = await storage.getChatSession(currentSessionId, userId);
    if (existingSession) {
      activeSession = existingSession;
    } else {
      const newSessionTitle = message ? `Conversa sobre "${message.substring(0, 20)}..." (ID antigo: ${currentSessionId})` : `Nova Conversa (ID antigo: ${currentSessionId}) ${(/* @__PURE__ */ new Date()).toLocaleDateString("pt-BR")}`;
      console.warn(`[MCP_HANDLER] Sess\xE3o ${currentSessionId} n\xE3o encontrada para usu\xE1rio ${userId}. Criando nova sess\xE3o.`);
      activeSession = await storage.createChatSession(userId, newSessionTitle);
    }
  } else {
    const newSessionTitle = message ? `Conversa sobre "${message.substring(0, 20)}..."` : `Nova Conversa ${(/* @__PURE__ */ new Date()).toLocaleDateString("pt-BR")}`;
    console.log(`[MCP_HANDLER] Criando nova sess\xE3o de chat para o usu\xE1rio ${userId} com t\xEDtulo: ${newSessionTitle}`);
    activeSession = await storage.createChatSession(userId, newSessionTitle);
  }
  await storage.addChatMessage({
    sessionId: activeSession.id,
    sender: "user",
    text: message || (attachmentUrl ? `Anexo: ${attachmentUrl}` : "Mensagem vazia."),
    attachmentUrl: attachmentUrl || null
  });
  let agentReplyText;
  const responsePayload = { sessionId: activeSession.id };
  let messageAlreadySavedBySpecialFlow = false;
  if (message) {
    const promptForIntent = `O usu\xE1rio perguntou: "${message}".
    Ele est\xE1 pedindo para NAVEGAR para alguma se\xE7\xE3o da plataforma OU para EXECUTAR ALGUMA A\xC7\xC3O como CRIAR algo?
    Se for NAVEGA\xC7\xC3O, responda com a rota (ex: /dashboard, /campaigns).
    Se for A\xC7\xC3O DE CRIA\xC7\xC3O DE CAMPANHA, responda com "create_campaign".
    Outras a\xE7\xF5es (responda com o c\xF3digo da a\xE7\xE3o):
      - "ver metricas da campanha X" -> get_campaign_metrics
    Se n\xE3o for navega\xE7\xE3o nem uma a\xE7\xE3o reconhecida, responda "N\xC3O".
    Exemplos:
    - "Me leve para campanhas" -> /campaigns
    - "Criar uma campanha chamada Fim de Ano" -> create_campaign
    - "Quero criar a campanha Oferta Especial" -> create_campaign
    `;
    const intentResponse = await openRouterService.generateContent(promptForIntent);
    const validRoutes = [
      "/dashboard",
      "/campaigns",
      "/creatives",
      "/budget",
      "/landingpages",
      "/whatsapp",
      "/copy",
      "/funnel",
      "/metrics",
      "/alerts",
      "/export",
      "/integrations"
    ];
    if (validRoutes.includes(intentResponse)) {
      console.log(`[MCP_HANDLER] Inten\xE7\xE3o de navega\xE7\xE3o detectada: ${intentResponse}`);
      agentReplyText = `Claro! Te levarei para ${intentResponse.replace("/", "") || "o Dashboard"}...`;
      responsePayload.action = "navigate";
      responsePayload.payload = intentResponse;
    } else if (intentResponse === "create_campaign") {
      console.log(`[MCP_HANDLER] Inten\xE7\xE3o de criar campanha detectada.`);
      const campaignName = await getCampaignNameFromMessage(message);
      if (campaignName) {
        try {
          const newCampaignData = {
            userId,
            name: campaignName,
            status: "draft",
            platforms: [],
            objectives: []
          };
          const createdCampaign = await storage.createCampaign(newCampaignData);
          const simpleSuccessMessage = `Campanha "${createdCampaign.name}" criada com sucesso como rascunho!`;
          agentReplyText = simpleSuccessMessage;
          await storage.addChatMessage({
            sessionId: activeSession.id,
            sender: "agent",
            text: simpleSuccessMessage
          });
          messageAlreadySavedBySpecialFlow = true;
          const campaignDetailsMessage = formatCampaignDetailsForChat(createdCampaign);
          agentReplyText += `

${campaignDetailsMessage}`;
          console.log(`[MCP_HANDLER] Campanha "${createdCampaign.name}" (ID: ${createdCampaign.id}) criada para usu\xE1rio ${userId}.`);
        } catch (creationError) {
          console.error("[MCP_HANDLER] Erro ao criar campanha via MCP:", creationError);
          agentReplyText = `Houve um problema ao tentar criar a campanha "${campaignName}". Detalhes: ${creationError.message || "Erro desconhecido."}`;
        }
      } else {
        agentReplyText = "Entendi que voc\xEA quer criar uma nova campanha, mas n\xE3o consegui identificar o nome. Poderia me dizer qual nome voc\xEA gostaria de dar para a nova campanha?";
      }
    } else {
      appLog("Nenhuma a\xE7\xE3o espec\xEDfica detectada. Usando IA geral.", "MCP_HANDLER");
      const messagesFromDbForContext = await storage.getChatMessages(activeSession.id, userId);
      const conversationHistory = messagesFromDbForContext.filter((msg) => msg.sender === "user" || msg.sender === "agent").slice(-10).map((msg) => `${msg.sender === "user" ? "Usu\xE1rio" : "Assistente"}: ${msg.text}`).join("\n");
      const contextPrompt = conversationHistory ? `Hist\xF3rico da conversa:
${conversationHistory}

Usu\xE1rio: ${message}` : message;
      agentReplyText = await openRouterService.generateChatResponse(contextPrompt);
    }
  } else {
    agentReplyText = `Recebido: "${message || "Anexo"}". Por favor, envie uma mensagem de texto.`;
  }
  if (!messageAlreadySavedBySpecialFlow) {
    await storage.addChatMessage({
      sessionId: activeSession.id,
      sender: "agent",
      text: agentReplyText
      // Salva a resposta completa que será enviada ao usuário
    });
  }
  responsePayload.reply = agentReplyText;
  return responsePayload;
}

// server/services/google-drive.service.ts
import { google } from "googleapis";
import { Readable } from "stream";
var GoogleDriveService = class {
  getCurrentAPIKey() {
    return getGoogleDriveAPIKey();
  }
  getDriveWithCurrentKey() {
    const apiKey = this.getCurrentAPIKey();
    if (!apiKey) {
      appError("Nenhuma chave Google API dispon\xEDvel", new Error("No API key"), "GOOGLE_DRIVE");
      return null;
    }
    return google.drive({ version: "v3", auth: apiKey });
  }
  getDriveWithAuth(authClient) {
    return google.drive({ version: "v3", auth: authClient });
  }
  async listFilesFromFolder(folderId) {
    let currentApiKey = null;
    try {
      const drive = this.getDriveWithCurrentKey();
      if (!drive) {
        throw new Error("Servi\xE7o do Google Drive n\xE3o inicializado. Verifique as API Keys.");
      }
      currentApiKey = this.getCurrentAPIKey();
      appLog(`Listando arquivos da pasta ${folderId}`, "GOOGLE_DRIVE", {
        keyPreview: currentApiKey?.substring(0, 8) + "..."
      });
      const response = await drive.files.list({
        q: `'${folderId}' in parents and trashed = false`,
        fields: "files(id, name, thumbnailLink, webViewLink, webContentLink, iconLink)",
        pageSize: 200
      });
      if (!response.data.files) return [];
      appLog(`${response.data.files.length} arquivos encontrados`, "GOOGLE_DRIVE");
      return response.data.files;
    } catch (error) {
      if (currentApiKey && (error.code === 401 || error.code === 403 || error.code === 429)) {
        markGoogleAPIKeyFailed(currentApiKey);
        appError(`Chave Google API falhada (${error.code})`, error, "GOOGLE_DRIVE");
        return this.listFilesFromFolder(folderId);
      }
      appError(`Erro ao buscar arquivos da pasta ${folderId}`, error, "GOOGLE_DRIVE");
      if (error.code === 404) throw new Error("Pasta n\xE3o encontrada. Verifique o ID e as permiss\xF5es de compartilhamento.");
      if (error.code === 403) throw new Error('Acesso negado. A pasta precisa ser compartilhada publicamente ("Qualquer pessoa com o link").');
      throw new Error("Falha ao comunicar com a API do Google Drive.");
    }
  }
  async uploadFileToFolder(authClient, file, folderId) {
    const drive = this.getDriveWithAuth(authClient);
    const fileMetadata = {
      name: file.originalname,
      parents: [folderId]
    };
    const media = {
      mimeType: file.mimetype,
      body: Readable.from(file.buffer)
    };
    try {
      const response = await drive.files.create({
        requestBody: fileMetadata,
        media,
        fields: "id, name, webViewLink, thumbnailLink, webContentLink"
      });
      const fileId = response.data.id;
      if (!fileId) throw new Error("O Google Drive n\xE3o retornou um ID para o ficheiro enviado.");
      await drive.permissions.create({
        fileId,
        requestBody: {
          role: "reader",
          type: "anyone"
        }
      });
      return response.data;
    } catch (error) {
      console.error("[GoogleDriveService] Erro ao fazer upload para o Google Drive:", error.message);
      throw new Error("Falha no upload do arquivo para o Google Drive.");
    }
  }
};
var googleDriveService = new GoogleDriveService();

// server/routes.ts
var LP_ASSETS_DIR = path4.join(UPLOADS_PATH, "lp-assets");
var CREATIVES_ASSETS_DIR = path4.join(UPLOADS_PATH, "creatives-assets");
var MCP_ATTACHMENTS_DIR = path4.join(UPLOADS_PATH, "mcp-attachments");
[LP_ASSETS_DIR, CREATIVES_ASSETS_DIR, MCP_ATTACHMENTS_DIR].forEach((dir) => {
  if (!fs3.existsSync(dir)) fs3.mkdirSync(dir, { recursive: true });
});
var creativesUpload = multer({ storage: multer.diskStorage({ destination: (req, file, cb) => cb(null, CREATIVES_ASSETS_DIR), filename: (req, file, cb) => {
  const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
  cb(null, file.fieldname + "-" + uniqueSuffix + path4.extname(file.originalname));
} }), limits: { fileSize: 15 * 1024 * 1024 } });
var lpAssetUpload = multer({ storage: multer.diskStorage({ destination: (req, file, cb) => cb(null, LP_ASSETS_DIR), filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_").toLowerCase()) }), limits: { fileSize: 5 * 1024 * 1024 } });
var mcpAttachmentUpload = multer({ storage: multer.diskStorage({ destination: (req, file, cb) => cb(null, MCP_ATTACHMENTS_DIR), filename: (req, file, cb) => {
  const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
  cb(null, "mcp-attachment-" + uniqueSuffix + path4.extname(file.originalname));
} }), limits: { fileSize: 5 * 1024 * 1024 } });
var authenticateToken = async (req, res, next) => {
  if (process.env.FORCE_AUTH_BYPASS === "true") {
    const user = await storage.getUser(1) || await storage.createUser({ username: "admin_bypass", email: "admin@example.com" });
    req.user = user;
    return next();
  }
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token n\xE3o fornecido." });
  try {
    const jwtSecret = getJWTSecretKey();
    const decoded = jwt.verify(token, jwtSecret);
    const user = await storage.getUser(decoded.userId);
    if (!user) return res.status(401).json({ error: "Usu\xE1rio n\xE3o encontrado ou token inv\xE1lido." });
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) return res.status(401).json({ error: "Token expirado." });
    if (error instanceof jwt.JsonWebTokenError) return res.status(403).json({ error: "Token inv\xE1lido." });
    next(error);
  }
};
var whatsappServiceInstances = /* @__PURE__ */ new Map();
function getWhatsappServiceForUser(userId) {
  if (!whatsappServiceInstances.has(userId)) {
    whatsappServiceInstances.set(userId, new WhatsappConnectionService(userId));
  }
  return whatsappServiceInstances.get(userId);
}
async function doRegisterRoutes(app2) {
  app2.use(express.json({ limit: "10mb" }));
  app2.use(express.urlencoded({ extended: true, limit: "10mb" }));
  const publicRouter = express.Router();
  const apiRouter = express.Router();
  const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);
  const handleZodError = (err, req, res, next) => {
    if (err instanceof ZodError) return res.status(400).json({ error: "Erro de valida\xE7\xE3o.", details: err.errors });
    next(err);
  };
  const handleError = (err, req, res, next) => {
    console.error(err);
    res.status(err.statusCode || 500).json({ error: err.message || "Erro interno do servidor." });
  };
  publicRouter.get("/health", (req, res) => res.status(200).json({ status: "ok" }));
  publicRouter.post("/auth/register", async (req, res, next) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const existing = await storage.getUserByEmail(data.email);
      if (existing) return res.status(409).json({ error: "Email j\xE1 cadastrado." });
      const user = await storage.createUser(data);
      const jwtSecret = getJWTSecretKey();
      const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: "7d" });
      res.status(201).json({ user: { id: user.id, username: user.username, email: user.email }, token });
    } catch (e) {
      next(e);
    }
  });
  publicRouter.post("/auth/login", async (req, res, next) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ error: "Email e senha s\xE3o obrigat\xF3rios." });
      const user = await storage.getUserByEmail(email);
      if (!user || !user.password) return res.status(401).json({ error: "Credenciais inv\xE1lidas." });
      const isValid = await storage.validatePassword(password, user.password);
      if (!isValid) return res.status(401).json({ error: "Credenciais inv\xE1lidas." });
      const jwtSecret = getJWTSecretKey();
      const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: "7d" });
      res.json({ user: { id: user.id, username: user.username, email: user.email }, token });
    } catch (e) {
      next(e);
    }
  });
  publicRouter.post("/auth/google", async (req, res, next) => {
    try {
      const { credential } = req.body;
      if (!credential) return res.status(400).json({ error: "Credencial do Google n\xE3o fornecida." });
      if (!GOOGLE_CLIENT_ID) return res.status(500).json({ error: "Google Client ID n\xE3o configurado no servidor." });
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: GOOGLE_CLIENT_ID
      });
      const payload = ticket.getPayload();
      if (!payload || !payload.email || !payload.name || !payload.sub) {
        return res.status(400).json({ error: "N\xE3o foi poss\xEDvel obter informa\xE7\xF5es do perfil do Google." });
      }
      let user = await storage.getUserByEmail(payload.email);
      if (!user) {
        user = await storage.createUser({
          email: payload.email,
          username: payload.name,
          googleId: payload.sub
        });
      } else if (!user.googleId) {
        const [updatedUser] = await db.update(users).set({ googleId: payload.sub }).where(eq2(users.id, user.id)).returning();
        user = updatedUser || user;
      }
      const jwtSecret = getJWTSecretKey();
      const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: "7d" });
      res.json({ user: { id: user.id, username: user.username, email: user.email }, token });
    } catch (error) {
      console.error("Erro na autentica\xE7\xE3o com Google:", error);
      next(new Error("Falha na autentica\xE7\xE3o com Google. Token inv\xE1lido ou expirado."));
    }
  });
  publicRouter.get("/landingpages/slug/:slug", async (req, res, next) => {
    try {
      const lp = await storage.getLandingPageBySlug(req.params.slug);
      if (!lp) return res.status(404).json({ error: "P\xE1gina n\xE3o encontrada" });
      res.json(lp);
    } catch (e) {
      next(e);
    }
  });
  apiRouter.use(authenticateToken);
  apiRouter.get("/dashboard", async (req, res, next) => {
    try {
      res.json(await storage.getDashboardData(req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/campaigns", async (req, res, next) => {
    try {
      res.json(await storage.getCampaigns(req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/campaigns", async (req, res, next) => {
    try {
      const data = insertCampaignSchema.parse(req.body);
      res.status(201).json(await storage.createCampaign({ ...data, userId: req.user.id }));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/campaigns/:id", async (req, res, next) => {
    try {
      res.json(await storage.getCampaign(parseInt(req.params.id), req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.put("/campaigns/:id", async (req, res, next) => {
    try {
      const data = insertCampaignSchema.partial().parse(req.body);
      res.json(await storage.updateCampaign(parseInt(req.params.id), data, req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.delete("/campaigns/:id", async (req, res, next) => {
    try {
      await storage.deleteCampaign(parseInt(req.params.id), req.user.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/creatives", async (req, res, next) => {
    try {
      const campaignIdQuery = req.query.campaignId;
      let campaignId = void 0;
      if (campaignIdQuery === "null" || campaignIdQuery === "none") {
        campaignId = null;
      } else if (campaignIdQuery) {
        campaignId = parseInt(campaignIdQuery);
      }
      res.json(await storage.getCreatives(req.user.id, campaignId));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/creatives", creativesUpload.single("file"), async (req, res, next) => {
    try {
      const fileUrl = req.file ? `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/creatives-assets/${req.file.filename}` : req.body.fileUrl || null;
      const data = insertCreativeSchema.parse({ ...req.body, fileUrl });
      const creative = await storage.createCreative({ ...data, userId: req.user.id });
      res.status(201).json(creative);
    } catch (e) {
      next(e);
    }
  });
  apiRouter.put("/creatives/:id", creativesUpload.single("file"), async (req, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.user.id;
      const existingCreative = await storage.getCreative(id, userId);
      if (!existingCreative) return res.status(404).json({ error: "Criativo n\xE3o encontrado ou n\xE3o pertence ao usu\xE1rio." });
      const { userId: _, ...updateDataRaw } = req.body;
      let updateData = insertCreativeSchema.partial().parse(updateDataRaw);
      if (req.file) {
        updateData.fileUrl = `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/creatives-assets/${req.file.filename}`;
        if (existingCreative.fileUrl) {
          try {
            const oldFileName = path4.basename(new URL(existingCreative.fileUrl).pathname);
            const oldFilePath = path4.join(CREATIVES_ASSETS_DIR, oldFileName);
            if (fs3.existsSync(oldFilePath)) fs3.unlinkSync(oldFilePath);
          } catch (e) {
            console.error("Falha ao deletar arquivo antigo em PUT:", e);
          }
        }
      }
      const updatedCreative = await storage.updateCreative(id, updateData, userId);
      if (!updatedCreative) return res.status(404).json({ error: "Falha ao atualizar criativo" });
      res.json(updatedCreative);
    } catch (e) {
      if (req.file) fs3.unlink(req.file.path, (err) => {
        if (err) console.error("Erro ao limpar arquivo ap\xF3s falha no PUT:", err);
      });
      next(e);
    }
  });
  apiRouter.delete("/creatives/:id", async (req, res, next) => {
    try {
      await storage.deleteCreative(parseInt(req.params.id), req.user.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/creatives/from-drive/:folderId", async (req, res, next) => {
    try {
      const { folderId } = req.params;
      if (!folderId) {
        return res.status(400).json({ error: "O ID da pasta do Google Drive \xE9 obrigat\xF3rio." });
      }
      const files = await googleDriveService.listFilesFromFolder(folderId);
      res.json(files);
    } catch (error) {
      if (error.message.includes("n\xE3o encontrada") || error.message.includes("Acesso negado")) {
        return res.status(403).json({ error: error.message });
      }
      next(error);
    }
  });
  apiRouter.post("/creatives/import-from-drive", async (req, res, next) => {
    try {
      const { campaignId, files } = req.body;
      const userId = req.user.id;
      if (!Array.isArray(files) || files.length === 0) {
        return res.status(400).json({ error: "Lista de arquivos \xE9 obrigat\xF3ria." });
      }
      const createdCreatives = [];
      for (const file of files) {
        const downloadUrl = file.webContentLink;
        if (!downloadUrl) continue;
        const response = await axios({ method: "get", url: downloadUrl, responseType: "stream" });
        const ext = path4.extname(file.name || "").toLowerCase() || ".jpg";
        const newFilename = `gdrive-import-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        const localFilePath = path4.join(CREATIVES_ASSETS_DIR, newFilename);
        const publicFileUrl = `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/creatives-assets/${newFilename}`;
        const writer = fs3.createWriteStream(localFilePath);
        response.data.pipe(writer);
        await new Promise((resolve, reject) => {
          writer.on("finish", resolve);
          writer.on("error", reject);
        });
        let type = "image";
        if ([".mp4", ".mov", ".avi", ".webm"].includes(ext)) {
          type = "video";
        }
        const dataToValidate = {
          campaignId: campaignId ? parseInt(campaignId) : null,
          name: file.name.replace(/\.[^/.]+$/, "") || "Criativo importado",
          type,
          fileUrl: publicFileUrl,
          thumbnailUrl: file.thumbnailLink,
          status: "pending"
        };
        const validatedData = insertCreativeSchema.parse(dataToValidate);
        const newCreative = await storage.createCreative({ ...validatedData, userId });
        createdCreatives.push(newCreative);
      }
      res.status(201).json({
        message: `${createdCreatives.length} criativo(s) importado(s) com sucesso!`,
        data: createdCreatives
      });
    } catch (error) {
      console.error("Erro no processo de importa\xE7\xE3o do Google Drive:", error);
      next(error);
    }
  });
  apiRouter.get("/funnels", async (req, res, next) => {
    try {
      res.json(await storage.getFunnels(req.user.id, req.query.campaignId ? Number(req.query.campaignId) : void 0));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/funnels", async (req, res, next) => {
    try {
      const data = insertFunnelSchema.parse(req.body);
      res.status(201).json(await storage.createFunnel({ ...data, userId: req.user.id }));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/metrics/campaign/:campaignId", async (req, res, next) => {
    try {
      res.json(await storage.getMetricsForCampaign(parseInt(req.params.campaignId), req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/copies", async (req, res, next) => {
    try {
      const { campaignId, phase, purpose, search } = req.query;
      res.json(await storage.getCopies(req.user.id, campaignId ? Number(campaignId) : void 0, phase, purpose, search));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/copies", async (req, res, next) => {
    try {
      const data = insertCopySchema.parse(req.body);
      res.status(201).json(await storage.createCopy({ ...data, userId: req.user.id }));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.delete("/copies/:id", async (req, res, next) => {
    try {
      await storage.deleteCopy(parseInt(req.params.id), req.user.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/landingpages", async (req, res, next) => {
    try {
      res.json(await storage.getLandingPages(req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/landingpages", async (req, res, next) => {
    try {
      const lpData = insertLandingPageSchema.parse({ ...req.body, userId: req.user.id });
      res.status(201).json(await storage.createLandingPage(lpData));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/landingpages/studio-project/:studioProjectId", async (req, res, next) => {
    try {
      const lp = await storage.getLandingPageByStudioProjectId(req.params.studioProjectId, req.user.id);
      if (!lp) return res.status(404).json({ error: "Projeto n\xE3o encontrado." });
      res.json({ project: lp.grapesJsData || {} });
    } catch (e) {
      next(e);
    }
  });
  apiRouter.put("/landingpages/:id", async (req, res, next) => {
    try {
      const lpData = insertLandingPageSchema.partial().parse(req.body);
      res.json(await storage.updateLandingPage(parseInt(req.params.id), lpData, req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.delete("/landingpages/:id", async (req, res, next) => {
    try {
      await storage.deleteLandingPage(parseInt(req.params.id), req.user.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/assets/lp-upload", lpAssetUpload.single("file"), (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ error: "Nenhum arquivo enviado." });
      const publicUrl = `${APP_BASE_URL}/${UPLOADS_DIR_NAME}/lp-assets/${req.file.filename}`;
      res.status(200).json([{ src: publicUrl }]);
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/assets/lp-delete", async (req, res, next) => {
    try {
      const { assets } = req.body;
      if (Array.isArray(assets)) {
        assets.forEach((asset) => {
          try {
            const filename = path4.basename(new URL(asset.src).pathname);
            const filePath = path4.join(LP_ASSETS_DIR, filename);
            if (fs3.existsSync(filePath)) fs3.unlinkSync(filePath);
          } catch (e) {
            console.warn(`Erro ao deletar asset: ${asset.src}`, e);
          }
        });
      }
      res.status(200).json({ message: "Solicita\xE7\xE3o processada." });
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/budgets", async (req, res, next) => {
    try {
      res.json(await storage.getBudgets(req.user.id, req.query.campaignId ? Number(req.query.campaignId) : void 0));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/budgets", async (req, res, next) => {
    try {
      const data = insertBudgetSchema.parse(req.body);
      res.status(201).json(await storage.createBudget({ ...data, userId: req.user.id }));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/alerts", async (req, res, next) => {
    try {
      res.json(await storage.getAlerts(req.user.id, req.query.unread === "true"));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.put("/alerts/:id/read", async (req, res, next) => {
    try {
      await storage.markAlertAsRead(parseInt(req.params.id), req.user.id);
      res.status(200).json({ success: true });
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/flows", async (req, res, next) => {
    try {
      const userId = req.user.id;
      const campaignIdQuery = req.query.campaignId;
      const campaignId = campaignIdQuery === "null" ? null : campaignIdQuery ? parseInt(campaignIdQuery, 10) : void 0;
      res.json(await storage.getFlows(userId, campaignId));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/flows/:id", async (req, res, next) => {
    try {
      const flow = await storage.getFlow(parseInt(req.params.id), req.user.id);
      return flow ? res.json(flow) : res.status(404).json({ error: "Fluxo n\xE3o encontrado." });
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/flows", async (req, res, next) => {
    try {
      const data = insertFlowSchema.parse(req.body);
      res.status(201).json(await storage.createFlow({ ...data, userId: req.user.id }));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.put("/flows/:id", async (req, res, next) => {
    try {
      const data = insertFlowSchema.partial().parse(req.body);
      res.json(await storage.updateFlow(parseInt(req.params.id), data, req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.delete("/flows/:id", async (req, res, next) => {
    try {
      await storage.deleteFlow(parseInt(req.params.id), req.user.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/whatsapp/connect", async (req, res, next) => {
    try {
      const service = getWhatsappServiceForUser(req.user.id);
      await service.connectToWhatsApp();
      res.status(202).json({ message: "Iniciando conex\xE3o." });
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/whatsapp/status", async (req, res, next) => {
    try {
      const status = WhatsappConnectionService.getStatus(req.user.id);
      res.json(status);
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/whatsapp/disconnect", async (req, res, next) => {
    try {
      const service = getWhatsappServiceForUser(req.user.id);
      await service.disconnectWhatsApp();
      res.json({ message: "Desconex\xE3o solicitada." });
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/whatsapp/reload-flow", (req, res) => res.json({ message: "Recarga solicitada." }));
  apiRouter.get("/whatsapp/contacts", async (req, res, next) => {
    try {
      res.json(await storage.getContacts(req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/whatsapp/messages", async (req, res, next) => {
    try {
      const contactNumber = req.query.contactNumber;
      if (!contactNumber) return res.status(400).json({ error: "N\xFAmero do contato \xE9 obrigat\xF3rio." });
      res.json(await storage.getMessages(req.user.id, contactNumber));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/whatsapp/messages", async (req, res, next) => {
    try {
      const { contactNumber, message } = insertWhatsappMessageSchema.pick({ contactNumber: true, message: true }).parse(req.body);
      const service = getWhatsappServiceForUser(req.user.id);
      const fullJid = contactNumber.endsWith("@s.whatsapp.net") ? contactNumber : `${contactNumber}@s.whatsapp.net`;
      await service.sendMessage(fullJid, { text: message });
      const savedMessage = await storage.createMessage({ contactNumber, message, direction: "outgoing", userId: req.user.id });
      res.status(201).json(savedMessage);
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/mcp/converse", async (req, res, next) => {
    try {
      const { message, sessionId, attachmentUrl } = req.body;
      const payload = await handleMCPConversation(req.user.id, message, sessionId, attachmentUrl);
      res.json(payload);
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/chat/sessions", async (req, res, next) => {
    try {
      const data = insertChatSessionSchema.parse(req.body);
      res.status(201).json(await storage.createChatSession(req.user.id, data.title));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/chat/sessions", async (req, res, next) => {
    try {
      res.json(await storage.getChatSessions(req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.get("/chat/sessions/:sessionId/messages", async (req, res, next) => {
    try {
      res.json(await storage.getChatMessages(parseInt(req.params.sessionId), req.user.id));
    } catch (e) {
      next(e);
    }
  });
  apiRouter.put("/chat/sessions/:sessionId/title", async (req, res, next) => {
    try {
      const updated = await storage.updateChatSessionTitle(parseInt(req.params.sessionId), req.user.id, req.body.title);
      res.json(updated);
    } catch (e) {
      next(e);
    }
  });
  apiRouter.delete("/chat/sessions/:sessionId", async (req, res, next) => {
    try {
      await storage.deleteChatSession(parseInt(req.params.sessionId), req.user.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  });
  apiRouter.post("/ai/generate-copy", async (req, res, next) => {
    try {
      const { purpose, details, product, audience, tone, platform } = req.body;
      let prompt = `Gere uma copy ${purpose} com os seguintes detalhes: ${details}`;
      if (product) prompt += `
Produto: ${product}`;
      if (audience) prompt += `
P\xFAblico-alvo: ${audience}`;
      if (tone) prompt += `
Tom: ${tone}`;
      if (platform) prompt += `
Plataforma: ${platform}`;
      prompt += `

Retorne a resposta em formato JSON com a seguinte estrutura:
{
  "title": "t\xEDtulo da copy",
  "content": "conte\xFAdo principal da copy",
  "cta": "call-to-action",
  "hashtags": ["#hashtag1", "#hashtag2"],
  "description": "descri\xE7\xE3o breve da copy"
}`;
      const response = await openRouterService.generateText(prompt);
      let generatedData;
      try {
        generatedData = JSON.parse(response);
      } catch (parseError) {
        generatedData = {
          title: "Copy Gerada",
          content: response,
          cta: "Saiba mais",
          hashtags: [],
          description: "Copy gerada pela IA"
        };
      }
      res.json([generatedData]);
    } catch (error) {
      next(error);
    }
  });
  apiRouter.post("/ai/generate-ideas", async (req, res, next) => {
    try {
      const { product, audience, objective } = req.body;
      const prompt = `Dado o produto "${product}" e o p\xFAblico-alvo "${audience}", gere uma lista de 5 ideias concisas para posts de blog ou redes sociais que seriam relevantes e engajadoras para este p\xFAblico, focando no objetivo de "${objective}".

Retorne as ideias como um array de strings em formato JSON:
{
  "contentIdeas": [
    "Ideia 1",
    "Ideia 2", 
    "Ideia 3",
    "Ideia 4",
    "Ideia 5"
  ]
}`;
      const response = await openRouterService.generateText(prompt);
      let parsedResult;
      try {
        parsedResult = JSON.parse(response);
      } catch (parseError) {
        const lines = response.split("\n").filter((line) => line.trim().length > 0);
        parsedResult = {
          contentIdeas: lines.slice(0, 5)
        };
      }
      const ideas = parsedResult.contentIdeas || [];
      res.json(ideas);
    } catch (error) {
      next(error);
    }
  });
  apiRouter.post("/ai/optimize-copy", async (req, res, next) => {
    try {
      const { originalCopy, purposeKey, objective, tone } = req.body;
      const prompt = `Analise e otimize a seguinte copy, originalmente criada para a finalidade de "${purposeKey}" com o objetivo de "${objective}" e tom "${tone}". A copy \xE9: '${originalCopy}'. Retorne uma vers\xE3o otimizada e, opcionalmente, uma breve nota sobre as mudan\xE7as feitas.

Responda em JSON com os campos:
{
  "optimizedCopy": "copy otimizada aqui",
  "optimizationNotes": "breve nota sobre as mudan\xE7as (opcional)"
}`;
      const response = await openRouterService.generateText(prompt);
      let optimizedData;
      try {
        optimizedData = JSON.parse(response);
      } catch (parseError) {
        optimizedData = {
          optimizedCopy: response,
          optimizationNotes: "Copy otimizada pela IA"
        };
      }
      res.json(optimizedData);
    } catch (error) {
      next(error);
    }
  });
  app2.use("/api", publicRouter);
  app2.use("/api", apiRouter);
  app2.use(handleZodError);
  app2.use(handleError);
  return createServer(app2);
}
var RouterSetup = {
  registerRoutes: doRegisterRoutes
};

// server/vite.ts
import { createServer as createViteServer } from "vite";
import path5 from "path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
import express2 from "express";
import fs4 from "fs";
var __dirname2 = path5.dirname(fileURLToPath2(import.meta.url));
function log(message, context) {
  const timestamp2 = (/* @__PURE__ */ new Date()).toLocaleTimeString("pt-BR", { hour12: false });
  console.log(`${timestamp2} [${context || "server-vite"}] ${message}`);
}
async function setupVite(app2, httpServer) {
  log("Configurando Vite Dev Server...", "setupVite");
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: { server: httpServer }
    },
    appType: "spa",
    root: path5.resolve(__dirname2, "..", "client")
  });
  app2.use(vite.middlewares);
  log("Vite Dev Server configurado e middleware adicionado.", "setupVite");
  app2.use("*", async (req, res, next) => {
    if (req.originalUrl.startsWith("/api")) {
      return next();
    }
    try {
      const url = req.originalUrl;
      let template = await vite.transformIndexHtml(url, fs4.readFileSync(path5.resolve(path5.resolve(__dirname2, "..", "client"), "index.html"), "utf-8"));
      res.status(200).set({ "Content-Type": "text/html" }).end(template);
    } catch (e) {
      if (e instanceof Error) {
        vite.ssrFixStacktrace(e);
        log(`Erro no middleware SPA fallback do Vite: ${e.message}`, "setupVite-error");
        next(e);
      } else {
        log(`Erro desconhecido no middleware SPA fallback do Vite`, "setupVite-error");
        next(new Error("Erro desconhecido no processamento da requisi\xE7\xE3o SPA."));
      }
    }
  });
  log("Middleware SPA fallback do Vite configurado.", "setupVite");
}
function serveStatic(app2) {
  const clientDistPath = path5.resolve(__dirname2, "..", "dist", "public");
  log(`[StaticServing] Servindo assets do frontend de: ${clientDistPath}`, "serveStatic");
  app2.use(express2.static(clientDistPath));
  app2.get("*", (req, res, next) => {
    if (req.originalUrl.startsWith("/api") || req.originalUrl.startsWith("/uploads")) {
      return next();
    }
    if (req.originalUrl.includes(".")) {
      return next();
    }
    log(`[SPA Fallback] Servindo index.html para ${req.originalUrl}`, "serveStatic");
    res.sendFile(path5.resolve(clientDistPath, "index.html"));
  });
}

// server/index.ts
import fs5 from "fs";
dotenv2.config();
async function ensureDatabaseSchema() {
  log("Verificando schema do banco de dados...", "db-check");
  try {
    const result = await db.execute(sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='users' AND column_name='google_id'
    `);
    if (result.rowCount === 0) {
      log("Coluna 'google_id' n\xE3o encontrada. Criando coluna...", "db-check");
      await db.execute(sql`ALTER TABLE "users" ADD COLUMN "google_id" text;`);
      await db.execute(sql`ALTER TABLE "users" ADD CONSTRAINT "users_google_id_unique" UNIQUE("google_id");`);
      log("Coluna 'google_id' criada com sucesso.", "db-check");
    } else {
      log("Schema do banco de dados est\xE1 correto.", "db-check");
    }
  } catch (error) {
    log(`Erro durante a verifica\xE7\xE3o do schema: ${error.message}`, "db-check-error");
    process.exit(1);
  }
}
var app = express3();
if (!fs5.existsSync(UPLOADS_PATH)) {
  fs5.mkdirSync(UPLOADS_PATH, { recursive: true });
  log(`[ServerInit] Criado diret\xF3rio de uploads em: ${UPLOADS_PATH}`, "server-init");
}
app.use(express3.json());
app.use(express3.urlencoded({ extended: false }));
app.use(`/${UPLOADS_DIR_NAME}`, (req, res, next) => {
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  next();
});
app.use(`/${UPLOADS_DIR_NAME}`, express3.static(UPLOADS_PATH));
log(`[StaticServing] Servindo uploads de usu\xE1rios a partir de /${UPLOADS_DIR_NAME} mapeado para ${UPLOADS_PATH}`, "server-init");
app.use((req, res, next) => {
  const start = Date.now();
  const path6 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(this, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path6.startsWith("/api")) {
      let logLine = `${req.method} ${path6} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse && Object.keys(capturedJsonResponse).length > 0) {
        const summary = JSON.stringify(capturedJsonResponse).substring(0, 100);
        logLine += ` :: ${summary}${summary.length === 100 ? "..." : ""}`;
      }
      if (logLine.length > 180) {
        logLine = logLine.slice(0, 179) + "\u2026";
      }
      log(logLine, "api-server");
    }
  });
  next();
});
(async () => {
  try {
    await ensureDatabaseSchema();
    const server = await RouterSetup.registerRoutes(app);
    app.use((err, _req, res, _next) => {
      console.error("[GLOBAL_ERROR_HANDLER] Erro capturado:", err.message, err.stack ? `
Stack: ${err.stack}` : "");
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Erro interno do servidor.";
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      } else {
        log(`[GLOBAL_ERROR_HANDLER] Headers j\xE1 enviados para ${status} ${message}`, "error");
      }
    });
    log(`Environment: NODE_ENV=${process.env.NODE_ENV}, app.get("env")=${app.get("env")}`, "server-init");
    if (process.env.NODE_ENV === "development") {
      log(`[ViteDev] Configurando Vite em modo de desenvolvimento...`, "server-init");
      await setupVite(app, server);
    } else {
      log(`[StaticServing] Configurando para servir arquivos est\xE1ticos em produ\xE7\xE3o...`, "server-init");
      serveStatic(app);
    }
    const port = process.env.PORT || 8e3;
    server.listen({ port, host: "0.0.0.0" }, () => {
      log(`Servidor HTTP iniciado e escutando na porta ${port} em modo ${process.env.NODE_ENV || "development"}`, "server-init");
    });
  } catch (error) {
    console.error("Falha cr\xEDtica ao iniciar o servidor:", error);
    process.exit(1);
  }
})();
