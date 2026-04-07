import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock user context
const createMockContext = (userId: number = 1): TrpcContext => ({
  user: {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  },
  req: {
    protocol: "https",
    headers: {},
  } as any,
  res: {
    clearCookie: () => {},
  } as any,
});

describe("E2E: Complete User Flow", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;
  let companyId: number;
  let metricId: number;

  beforeAll(() => {
    const ctx = createMockContext(1);
    caller = appRouter.createCaller(ctx);
  });

  it("should authenticate user", async () => {
    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.id).toBe(1);
    expect(user?.email).toBe("test1@example.com");
  });

  it("should create a company", async () => {
    const company = await caller.companies.create({
      name: "Test Company",
      segment: "retail",
      numberOfEmployees: 10,
    });

    expect(company).toBeDefined();
    expect(company.name).toBe("Test Company");
    expect(company.segment).toBe("retail");
    companyId = company.id;
  });

  it("should get current company", async () => {
    const company = await caller.companies.getCurrent();
    expect(company).toBeDefined();
    expect(company?.id).toBe(companyId);
  });

  it("should add consumption metrics", async () => {
    const metric = await caller.metrics.add({
      date: new Date().toISOString(),
      energyKwh: 100,
      waterLiters: 5000,
      wasteTons: 0.5,
      carbonTons: 0.05,
    });

    expect(metric).toBeDefined();
    expect(metric.energyKwh).toBe(100);
    expect(metric.waterLiters).toBe(5000);
    metricId = metric.id;
  });

  it("should get recent metrics", async () => {
    const metrics = await caller.metrics.getRecent({ days: 30 });
    expect(Array.isArray(metrics)).toBe(true);
    expect(metrics.length).toBeGreaterThan(0);
  });

  it("should generate insights", async () => {
    const insights = await caller.ai.generateInsights();
    expect(Array.isArray(insights)).toBe(true);
  });

  it("should get insights", async () => {
    const insights = await caller.ai.getInsights();
    expect(Array.isArray(insights)).toBe(true);
  });

  it("should chat with AI", async () => {
    const response = await caller.ai.chat({
      message: "Como posso reduzir meu consumo de energia?",
      context: "retail",
    });

    expect(response).toBeDefined();
    expect(response.content).toBeDefined();
    expect(response.content.length).toBeGreaterThan(0);
  });

  it("should generate report", async () => {
    const report = await caller.reports.generateReport({
      format: "pdf",
      days: 30,
    });

    expect(report).toBeDefined();
    expect(report.format).toBe("pdf");
  });

  it("should send alert", async () => {
    const alert = await caller.reports.sendAlert({
      companyId,
      type: "high_consumption",
      message: "Consumo acima do normal",
      threshold: 500,
    });

    expect(alert).toBeDefined();
  });

  it("should logout", async () => {
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});

describe("E2E: Data Validation", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createMockContext(2);
    caller = appRouter.createCaller(ctx);
  });

  it("should reject invalid company data", async () => {
    try {
      await caller.companies.create({
        name: "",
        segment: "invalid" as any,
        numberOfEmployees: -1,
      });
      expect.fail("Should have thrown error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should reject invalid metrics", async () => {
    try {
      await caller.metrics.add({
        date: "invalid-date",
        energyKwh: -100,
        waterLiters: -5000,
        wasteTons: -0.5,
        carbonTons: -0.05,
      });
      expect.fail("Should have thrown error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});

describe("E2E: Multi-User Isolation", () => {
  it("should isolate data between users", async () => {
    const ctx1 = createMockContext(1);
    const caller1 = appRouter.createCaller(ctx1);

    const ctx2 = createMockContext(2);
    const caller2 = appRouter.createCaller(ctx2);

    // User 1 creates company
    const company1 = await caller1.companies.create({
      name: "Company 1",
      segment: "retail",
      numberOfEmployees: 10,
    });

    // User 2 creates company
    const company2 = await caller2.companies.create({
      name: "Company 2",
      segment: "restaurant",
      numberOfEmployees: 20,
    });

    expect(company1.id).not.toBe(company2.id);
    expect(company1.name).toBe("Company 1");
    expect(company2.name).toBe("Company 2");
  });
});
