import { describe, it, expect, vi, beforeEach } from "vitest";
import { aiRouter } from "./routers/ai";

// Mock dependencies
vi.mock("./db", () => ({
  getCompanyByUserId: vi.fn(),
  getMetricsForCompany: vi.fn(),
  getCompanySegment: vi.fn(),
  createAiInsight: vi.fn(),
  getAiInsights: vi.fn(),
}));

vi.mock("./services/validation.service", () => ({
  getSegmentBenchmarks: vi.fn(() => ({
    avgEnergyKwh: 1000,
    avgWaterLiters: 5000,
  })),
}));

vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("AI Router - Insights Generation with Markdown Cleanup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should generate insights and clean markdown from LLM response", async () => {
    const { invokeLLM } = await import("./_core/llm");
    const db = await import("./db");
    
    // Mock company and metrics
    (db.getCompanyByUserId as any).mockResolvedValue({
      id: "company-1",
      name: "Test Company",
      userId: "user-1",
    });

    (db.getMetricsForCompany as any).mockResolvedValue([
      { energyKwh: 1000, waterLiters: 5000 },
      { energyKwh: 1100, waterLiters: 5100 },
      { energyKwh: 900, waterLiters: 4900 },
    ]);

    (db.getCompanySegment as any).mockResolvedValue({
      segment: "varejo",
    });

    // Mock LLM response with markdown formatting (as it comes from OpenAI)
    (invokeLLM as any).mockResolvedValue({
      choices: [
        {
          message: {
            content: `\`\`\`json
[
  {
    "title": "Consumo Elevado de Energia",
    "description": "Seu consumo está 10% acima da média",
    "type": "anomaly",
    "priority": "high",
    "potentialSavings": 500
  },
  {
    "title": "Oportunidade de Economia de Água",
    "description": "Implementar sistema de reuso pode economizar 20%",
    "type": "opportunity",
    "priority": "medium",
    "potentialSavings": 1000
  }
]
\`\`\``,
          },
        },
      ],
    });

    // Create a mock context
    const ctx = {
      user: { id: "user-1" },
    };

    // Call the procedure
    const caller = aiRouter.createCaller(ctx as any);
    const result = await caller.generateInsights();

    // Verify results
    expect(result.success).toBe(true);
    expect(result.count).toBe(2);
    expect(db.createAiInsight).toHaveBeenCalledTimes(2);
    
    // Verify first insight
    const firstCall = (db.createAiInsight as any).mock.calls[0];
    expect(firstCall[0]).toBe("company-1");
    expect(firstCall[1].title).toBe("Consumo Elevado de Energia");
    expect(firstCall[1].insightType).toBe("anomaly");
    expect(firstCall[1].priority).toBe("high");
  });

  it("should handle LLM response without markdown", async () => {
    const { invokeLLM } = await import("./_core/llm");
    const db = await import("./db");
    
    (db.getCompanyByUserId as any).mockResolvedValue({
      id: "company-1",
      name: "Test Company",
      userId: "user-1",
    });

    (db.getMetricsForCompany as any).mockResolvedValue([
      { energyKwh: 1000, waterLiters: 5000 },
    ]);

    (db.getCompanySegment as any).mockResolvedValue({
      segment: "varejo",
    });

    // Mock LLM response without markdown
    (invokeLLM as any).mockResolvedValue({
      choices: [
        {
          message: {
            content: `[
  {
    "title": "Test Insight",
    "description": "Test description",
    "type": "recommendation",
    "priority": "low",
    "potentialSavings": 100
  }
]`,
          },
        },
      ],
    });

    const ctx = {
      user: { id: "user-1" },
    };

    const caller = aiRouter.createCaller(ctx as any);
    const result = await caller.generateInsights();

    expect(result.success).toBe(true);
    expect(result.count).toBe(1);
    expect(db.createAiInsight).toHaveBeenCalledTimes(1);
  });

  it("should handle markdown without newline after opening backticks", async () => {
    const { invokeLLM } = await import("./_core/llm");
    const db = await import("./db");
    
    (db.getCompanyByUserId as any).mockResolvedValue({
      id: "company-1",
      name: "Test Company",
      userId: "user-1",
    });

    (db.getMetricsForCompany as any).mockResolvedValue([
      { energyKwh: 1000, waterLiters: 5000 },
    ]);

    (db.getCompanySegment as any).mockResolvedValue({
      segment: "varejo",
    });

    // Mock LLM response with markdown but no newline
    (invokeLLM as any).mockResolvedValue({
      choices: [
        {
          message: {
            content: `\`\`\`json[{"title":"Test","description":"Test","type":"recommendation","priority":"low","potentialSavings":100}]\`\`\``,
          },
        },
      ],
    });

    const ctx = {
      user: { id: "user-1" },
    };

    const caller = aiRouter.createCaller(ctx as any);
    const result = await caller.generateInsights();

    expect(result.success).toBe(true);
    expect(result.count).toBe(1);
  });

  it("should return error when no metrics available", async () => {
    const db = await import("./db");
    
    (db.getCompanyByUserId as any).mockResolvedValue({
      id: "company-1",
      name: "Test Company",
      userId: "user-1",
    });

    (db.getMetricsForCompany as any).mockResolvedValue([]);

    const ctx = {
      user: { id: "user-1" },
    };

    const caller = aiRouter.createCaller(ctx as any);
    const result = await caller.generateInsights();

    expect(result.success).toBe(false);
    expect(result.message).toBe("Nenhuma métrica disponível");
  });

  it("should return error when company not found", async () => {
    const db = await import("./db");
    
    (db.getCompanyByUserId as any).mockResolvedValue(null);

    const ctx = {
      user: { id: "user-1" },
    };

    const caller = aiRouter.createCaller(ctx as any);
    
    try {
      await caller.generateInsights();
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toBe("Empresa não encontrada");
    }
  });
});
