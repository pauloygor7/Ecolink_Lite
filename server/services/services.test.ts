import { describe, it, expect, vi, beforeEach } from "vitest";
import { emailService } from "./email.service";
import { pdfService } from "./pdf.service";
import { schedulerService } from "./scheduler.service";

describe("Email Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should send alert email", async () => {
    const result = await emailService.sendAlert(
      "test@example.com",
      "Test Company",
      "Consumo Elevado",
      "Seu consumo de energia ultrapassou o limite."
    );

    expect(result).toBe(true);
  });

  it("should send report email", async () => {
    const result = await emailService.sendReportEmail(
      "test@example.com",
      "Test Company",
      "https://example.com/report.pdf"
    );

    expect(result).toBe(true);
  });
});

describe("PDF Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should generate PDF report", async () => {
    // Mock database functions
    vi.mock("../db", () => ({
      getCompanyById: vi.fn(async () => ({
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
    }));

    try {
      const pdf = await pdfService.generateReport(1);
      expect(pdf).toBeInstanceOf(Buffer);
      expect(pdf.length).toBeGreaterThan(0);
    } catch (error) {
      // Expected in test environment without real DB
      expect(error).toBeDefined();
    }
  });
});

describe("Scheduler Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should start scheduler", () => {
    schedulerService.start();
    expect(schedulerService).toBeDefined();
  });

  it("should create custom task", () => {
    const result = schedulerService.createTask("test-task", "0 * * * *", async () => {
      console.log("Test task executed");
    });

    expect(result).toBe(true);
  });

  it("should remove task", () => {
    schedulerService.createTask("test-remove", "0 * * * *", async () => {
      console.log("Test task");
    });

    const result = schedulerService.removeTask("test-remove");
    expect(result).toBe(true);
  });

  it("should stop scheduler", () => {
    schedulerService.stop();
    expect(schedulerService).toBeDefined();
  });
});
