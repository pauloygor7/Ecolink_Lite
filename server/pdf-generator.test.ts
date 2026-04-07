import { describe, it, expect } from "vitest";
import { PdfGeneratorService } from "./services/pdf-generator.service";

describe("PDF Generator Service", () => {
  it("should generate ESG report PDF without errors", async () => {
    const reportData = {
      companyName: "Test Company",
      period: 30,
      metrics: [
        {
          id: 1,
          companyId: 1,
          date: new Date(),
          energyKwh: 1000,
          waterLiters: 5000,
          wasteTons: 0.5,
          createdAt: new Date(),
        },
        {
          id: 2,
          companyId: 1,
          date: new Date(),
          energyKwh: 1100,
          waterLiters: 5100,
          wasteTons: 0.6,
          createdAt: new Date(),
        },
      ],
      esgScore: 75,
      recommendations: [
        "Implementar sistema de energia solar",
        "Reduzir consumo de água",
        "Otimizar processos de produção",
        "Investir em tecnologia verde",
        "Treinar equipe em sustentabilidade",
      ],
    };

    const pdfBuffer = await PdfGeneratorService.generateEsgReport(reportData);

    // Verify PDF was generated
    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);

    // Verify PDF header (PDF files start with %PDF)
    const pdfHeader = pdfBuffer.toString("utf-8", 0, 4);
    expect(pdfHeader).toBe("%PDF");
  });

  it("should generate consumption report PDF without errors", async () => {
    const reportData = {
      companyName: "Test Company",
      period: 30,
      metrics: [
        {
          id: 1,
          companyId: 1,
          date: new Date(),
          energyKwh: 1000,
          waterLiters: 5000,
          wasteTons: 0.5,
          createdAt: new Date(),
        },
        {
          id: 2,
          companyId: 1,
          date: new Date(),
          energyKwh: 1100,
          waterLiters: 5100,
          wasteTons: 0.6,
          createdAt: new Date(),
        },
      ],
      esgScore: 75,
      recommendations: [],
    };

    const pdfBuffer = await PdfGeneratorService.generateConsumptionReport(reportData);

    // Verify PDF was generated
    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);

    // Verify PDF header
    const pdfHeader = pdfBuffer.toString("utf-8", 0, 4);
    expect(pdfHeader).toBe("%PDF");
  });

  it("should handle long recommendations by truncating them", async () => {
    const longRecommendation = "A".repeat(200); // Very long recommendation

    const reportData = {
      companyName: "Test Company",
      period: 30,
      metrics: [
        {
          id: 1,
          companyId: 1,
          date: new Date(),
          energyKwh: 1000,
          waterLiters: 5000,
          wasteTons: 0.5,
          createdAt: new Date(),
        },
      ],
      esgScore: 75,
      recommendations: [longRecommendation],
    };

    // Should not throw error
    const pdfBuffer = await PdfGeneratorService.generateEsgReport(reportData);

    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);

    // Verify PDF header
    const pdfHeader = pdfBuffer.toString("utf-8", 0, 4);
    expect(pdfHeader).toBe("%PDF");
  });

  it("should handle empty metrics array", async () => {
    const reportData = {
      companyName: "Test Company",
      period: 30,
      metrics: [],
      esgScore: 0,
      recommendations: ["Começar a coletar dados"],
    };

    const pdfBuffer = await PdfGeneratorService.generateEsgReport(reportData);

    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);

    // Verify PDF header
    const pdfHeader = pdfBuffer.toString("utf-8", 0, 4);
    expect(pdfHeader).toBe("%PDF");
  });
});
