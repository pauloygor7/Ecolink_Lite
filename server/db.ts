
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, companies, consumptionMetrics, InsertConsumptionMetric, chatMessages, consumptionAlerts, companySegments, consumptionTargets, dataUploads, ocrExtractions, aiInsights, esgReports } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result[0];
}

// Company queries
export async function getOrCreateCompany(userId: number, name: string, sector?: string, employees?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(companies).where(eq(companies.userId, userId)).limit(1);
  if (existing.length > 0) return existing[0];

  const result = await db.insert(companies).values({
    userId,
    name,
    sector,
    employees,
  });

  const inserted = await db.select().from(companies).where(eq(companies.id, result[0].insertId as number)).limit(1);
  return inserted[0];
}

export async function getCompanyById(companyId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
  return result[0];
}

export async function getCompanyByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(companies).where(eq(companies.userId, userId)).limit(1);
  return result[0];
}

// Consumption metrics queries
export async function addConsumptionMetric(companyId: number, data: InsertConsumptionMetric) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(consumptionMetrics).values({ ...data, companyId });
}

export async function getMetricsForCompany(companyId: number, days: number = 30) {
  const db = await getDb();
  if (!db) return [];
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const result = await db
    .select()
    .from(consumptionMetrics)
    .where(eq(consumptionMetrics.companyId, companyId))
    .orderBy(consumptionMetrics.date);
  return result.filter(m => new Date(m.date) >= startDate);
}

// Chat messages queries
export async function addChatMessage(companyId: number, role: "user" | "assistant", content: string, type: "chat" | "diagnosis" = "chat") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(chatMessages).values({ companyId, role, content, type });
}

export async function getChatHistory(companyId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.companyId, companyId))
    .orderBy(chatMessages.createdAt)
    .limit(limit);
  return result;
}

// Alerts queries
export async function createAlert(companyId: number, type: "high_consumption" | "critical_opportunity" | "esg_milestone", metric?: string, value?: number, threshold?: number, message?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(consumptionAlerts).values({ companyId, type, metric, value, threshold, message });
}

export async function getUnsentAlerts(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select()
    .from(consumptionAlerts)
    .where(eq(consumptionAlerts.companyId, companyId))
    .orderBy(consumptionAlerts.createdAt);
  return result.filter(a => !a.emailSent);
}

export async function markAlertAsSent(alertId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(consumptionAlerts).set({ emailSent: 1 }).where(eq(consumptionAlerts.id, alertId));
}


// Company Segments
export async function getCompanySegment(companyId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(companySegments).where(eq(companySegments.companyId, companyId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCompanySegment(companyId: number, segment: string, subsegment?: string) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(companySegments).values({
    companyId,
    segment,
    subsegment,
  });
  return await getCompanySegment(companyId);
}

// Consumption Targets
export async function getConsumptionTargets(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(consumptionTargets).where(eq(consumptionTargets.companyId, companyId));
}

export async function createConsumptionTarget(companyId: number, data: any) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(consumptionTargets).values({
    companyId,
    ...data,
  });
}

// Data Uploads
export async function createDataUpload(companyId: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(dataUploads).values({
    companyId,
    userId,
    ...data,
  });
  return result;
}

export async function getDataUploads(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(dataUploads).where(eq(dataUploads.companyId, companyId));
}

export async function updateDataUploadStatus(uploadId: number, status: string, recordsProcessed: number, recordsSkipped: number) {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(dataUploads).set({
    status: status as any,
    recordsProcessed,
    recordsSkipped,
  }).where(eq(dataUploads.id, uploadId));
}

// OCR Extractions
export async function createOcrExtraction(companyId: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(ocrExtractions).values({
    companyId,
    userId,
    ...data,
  });
  return result;
}

export async function getOcrExtractions(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ocrExtractions).where(eq(ocrExtractions.companyId, companyId));
}

export async function confirmOcrExtraction(extractionId: number, confirmedValue: number) {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(ocrExtractions).set({
    isConfirmed: 1,
    confirmedValue,
  }).where(eq(ocrExtractions.id, extractionId));
}

// AI Insights
export async function createAiInsight(companyId: number, data: any) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(aiInsights).values({
    companyId,
    ...data,
  });
}

export async function getAiInsights(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(aiInsights).where(eq(aiInsights.companyId, companyId));
}

// ESG Reports
export async function createEsgReport(companyId: number, data: any) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(esgReports).values({
    companyId,
    ...data,
  });
}

export async function getEsgReports(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(esgReports).where(eq(esgReports.companyId, companyId));
}

export async function getLatestEsgReport(companyId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(esgReports).where(eq(esgReports.companyId, companyId)).orderBy(desc(esgReports.createdAt)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
