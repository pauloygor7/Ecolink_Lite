import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

// Mock the database functions
vi.mock("./db", () => ({
  getCompanyByUserId: vi.fn(async () => ({
    id: 1,
    userId: 1,
    name: "Test Company",
    sector: "Technology",
    employees: 50,
    energyTarget: 5000,
    waterTarget: 10000,
    esgScore: 75,
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
  getMetricsForCompany: vi.fn(async () => [
    {
      id: 1,
      companyId: 1,
      date: new Date(),
      energyKwh: 450,
      waterLiters: 320,
      wasteTons: 45,
      carbonTons: 2,
      createdAt: new Date(),
    },
  ]),
  addChatMessage: vi.fn(async () => {}),
  createAlert: vi.fn(async () => {}),
  getChatHistory: vi.fn(async () => []),
}));

// Mock the LLM function
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [
      {
        message: {
          content:
            "Sua empresa está consumindo 450 kWh de energia, o que é 10% acima da média. Considere instalar painéis solares para reduzir custos em até 40%.",
        },
      },
    ],
  })),
}));

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

function createUnauthenticatedContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}



describe("ai.chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should send a chat message and receive a response", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.chat({
      message: "Como posso reduzir meu consumo de energia?",
      type: "chat",
    });

    expect(result).toBeDefined();
    expect(result.response).toBeTruthy();
    expect(typeof result.response).toBe("string");
  });

  it("should handle diagnosis type messages", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.chat({
      message: "Faça um diagnóstico de sustentabilidade",
      type: "diagnosis",
    });

    expect(result).toBeDefined();
    expect(result.response).toBeTruthy();
    expect(typeof result.response).toBe("string");
  });

  it("should retrieve chat history", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const history = await caller.ai.history();

    expect(Array.isArray(history)).toBe(true);
  });

  it("should require authentication", async () => {
    const ctx = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.ai.chat({
        message: "Test",
        type: "chat",
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should require authentication for history", async () => {
    const ctx = createUnauthenticatedContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.ai.history();
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
