import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Companies table - stores company information for ESG monitoring
 */
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  sector: varchar("sector", { length: 100 }),
  employees: int("employees"),
  energyTarget: int("energyTarget"), // kWh target
  waterTarget: int("waterTarget"), // liters target
  esgScore: int("esgScore").default(0), // 0-100
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Consumption metrics - tracks energy, water, and waste consumption
 */
export const consumptionMetrics = mysqlTable("consumptionMetrics", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  energyKwh: int("energyKwh").default(0), // kilowatt-hours
  waterLiters: int("waterLiters").default(0), // liters
  wasteTons: int("wasteTons").default(0), // tons
  carbonTons: int("carbonTons").default(0), // CO2 equivalent
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ConsumptionMetric = typeof consumptionMetrics.$inferSelect;
export type InsertConsumptionMetric = typeof consumptionMetrics.$inferInsert;

/**
 * Chat messages - stores conversation history with AI
 */
export const chatMessages = mysqlTable("chatMessages", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  type: mysqlEnum("type", ["chat", "diagnosis"]).default("chat"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

/**
 * Consumption alerts - tracks alerts for high consumption or critical opportunities
 */
export const consumptionAlerts = mysqlTable("consumptionAlerts", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["high_consumption", "critical_opportunity", "esg_milestone"]).notNull(),
  metric: varchar("metric", { length: 50 }), // energy, water, waste, carbon
  value: int("value"),
  threshold: int("threshold"),
  message: text("message"),
  emailSent: int("emailSent").default(0), // boolean as int
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ConsumptionAlert = typeof consumptionAlerts.$inferSelect;
export type InsertConsumptionAlert = typeof consumptionAlerts.$inferInsert;

/**
 * Company segments for AI contextualization
 */
export const companySegments = mysqlTable("companySegments", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  segment: varchar("segment", { length: 50 }).notNull(), // varejo, restaurante, clinica, escritorio, coworking
  subsegment: varchar("subsegment", { length: 100 }),
  benchmarkEnergyKwh: int("benchmarkEnergyKwh"),
  benchmarkWaterLiters: int("benchmarkWaterLiters"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CompanySegment = typeof companySegments.$inferSelect;
export type InsertCompanySegment = typeof companySegments.$inferInsert;

/**
 * Consumption targets/goals for companies
 */
export const consumptionTargets = mysqlTable("consumptionTargets", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  period: varchar("period", { length: 20 }).notNull(), // monthly, quarterly, yearly
  targetEnergyKwh: int("targetEnergyKwh"),
  targetWaterLiters: int("targetWaterLiters"),
  targetWasteTons: int("targetWasteTons"),
  targetCarbonTons: int("targetCarbonTons"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ConsumptionTarget = typeof consumptionTargets.$inferSelect;
export type InsertConsumptionTarget = typeof consumptionTargets.$inferInsert;

/**
 * Data uploads (Excel, CSV, etc)
 */
export const dataUploads = mysqlTable("dataUploads", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileType: varchar("fileType", { length: 20 }).notNull(), // excel, csv, pdf
  fileSize: int("fileSize"),
  s3Key: varchar("s3Key", { length: 255 }),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending"),
  recordsProcessed: int("recordsProcessed").default(0),
  recordsSkipped: int("recordsSkipped").default(0),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DataUpload = typeof dataUploads.$inferSelect;
export type InsertDataUpload = typeof dataUploads.$inferInsert;

/**
 * OCR extractions from utility bills
 */
export const ocrExtractions = mysqlTable("ocrExtractions", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: varchar("imageUrl", { length: 255 }).notNull(),
  billType: varchar("billType", { length: 50 }).notNull(), // energia, agua, gas
  extractedDate: timestamp("extractedDate"),
  extractedValue: int("extractedValue"),
  extractedUnit: varchar("extractedUnit", { length: 20 }),
  confidence: int("confidence"),
  isConfirmed: int("isConfirmed").default(0),
  confirmedValue: int("confirmedValue"),
  ocrText: text("ocrText"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OcrExtraction = typeof ocrExtractions.$inferSelect;
export type InsertOcrExtraction = typeof ocrExtractions.$inferInsert;

/**
 * AI-generated insights
 */
export const aiInsights = mysqlTable("aiInsights", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  insightType: varchar("insightType", { length: 50 }).notNull(), // trend, anomaly, recommendation, opportunity
  category: varchar("category", { length: 50 }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  actionable: int("actionable").default(1),
  potentialSavings: int("potentialSavings"),
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).default("medium"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AiInsight = typeof aiInsights.$inferSelect;
export type InsertAiInsight = typeof aiInsights.$inferInsert;

/**
 * Generated ESG reports
 */
export const esgReports = mysqlTable("esgReports", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull().references(() => companies.id, { onDelete: "cascade" }),
  period: varchar("period", { length: 50 }).notNull(),
  esgScore: int("esgScore"),
  energyScore: int("energyScore"),
  waterScore: int("waterScore"),
  wasteScore: int("wasteScore"),
  carbonScore: int("carbonScore"),
  pdfUrl: varchar("pdfUrl", { length: 255 }),
  summary: text("summary"),
  recommendations: text("recommendations"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EsgReport = typeof esgReports.$inferSelect;
export type InsertEsgReport = typeof esgReports.$inferInsert;
