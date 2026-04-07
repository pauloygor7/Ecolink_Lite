import { z } from "zod";

/**
 * Validation schemas for Ecolink Lite
 */

export const createMetricSchema = z.object({
  date: z.string().datetime(),
  energyKwh: z.number().int().min(0).max(999999),
  waterLiters: z.number().int().min(0).max(999999),
  wasteTons: z.number().int().min(0).max(999999),
  carbonTons: z.number().int().min(0).max(999999),
});

export const updateCompanySchema = z.object({
  name: z.string().min(1).max(255).optional(),
  sector: z.string().max(100).optional(),
  employees: z.number().int().min(1).optional(),
  energyTarget: z.number().int().min(0).optional(),
  waterTarget: z.number().int().min(0).optional(),
});

export const createSegmentSchema = z.object({
  segment: z.enum(["varejo", "restaurante", "clinica", "escritorio", "coworking", "outro"]),
  subsegment: z.string().max(100).optional(),
});

export const createTargetSchema = z.object({
  period: z.enum(["monthly", "quarterly", "yearly"]),
  targetEnergyKwh: z.number().int().min(0).optional(),
  targetWaterLiters: z.number().int().min(0).optional(),
  targetWasteTons: z.number().int().min(0).optional(),
  targetCarbonTons: z.number().int().min(0).optional(),
});

export const uploadDataSchema = z.object({
  fileName: z.string().min(1).max(255),
  fileType: z.enum(["excel", "csv", "pdf"]),
  fileSize: z.number().int().min(1).max(50 * 1024 * 1024), // Max 50MB
});

export const ocrExtractionSchema = z.object({
  billType: z.enum(["energia", "agua", "gas"]),
  extractedValue: z.number().int().min(0),
  extractedUnit: z.string().max(20),
  confidence: z.number().int().min(0).max(100),
});

export const confirmOcrSchema = z.object({
  confirmedValue: z.number().int().min(0),
});

/**
 * Business logic validations
 */

export function validateMetricAnomalies(
  current: { energyKwh: number; waterLiters: number },
  previous: { energyKwh: number; waterLiters: number } | null,
  threshold: number = 50 // 50% threshold
): { isAnomaly: boolean; reason?: string } {
  if (!previous) return { isAnomaly: false };

  const energyChange = ((current.energyKwh - previous.energyKwh) / previous.energyKwh) * 100;
  const waterChange = ((current.waterLiters - previous.waterLiters) / previous.waterLiters) * 100;

  if (Math.abs(energyChange) > threshold) {
    return {
      isAnomaly: true,
      reason: `Consumo de energia variou ${energyChange.toFixed(1)}% comparado ao período anterior`,
    };
  }

  if (Math.abs(waterChange) > threshold) {
    return {
      isAnomaly: true,
      reason: `Consumo de água variou ${waterChange.toFixed(1)}% comparado ao período anterior`,
    };
  }

  return { isAnomaly: false };
}

export function calculateEsgScore(metrics: {
  energyKwh: number;
  waterLiters: number;
  wasteTons: number;
  carbonTons: number;
}): number {
  // Simplified ESG score calculation
  // In production, this would use industry benchmarks and more complex logic
  const baseScore = 50;
  
  // Penalize high consumption
  const energyPenalty = Math.min(metrics.energyKwh / 1000, 25);
  const waterPenalty = Math.min(metrics.waterLiters / 10000, 15);
  const wastePenalty = Math.min(metrics.wasteTons * 5, 10);

  const score = Math.max(0, baseScore - energyPenalty - waterPenalty - wastePenalty);
  return Math.round(score);
}

export function getSegmentBenchmarks(segment: string): {
  avgEnergyKwh: number;
  avgWaterLiters: number;
  avgWasteTons: number;
} {
  const benchmarks: Record<string, any> = {
    varejo: {
      avgEnergyKwh: 5000,
      avgWaterLiters: 2000,
      avgWasteTons: 50,
    },
    restaurante: {
      avgEnergyKwh: 8000,
      avgWaterLiters: 5000,
      avgWasteTons: 100,
    },
    clinica: {
      avgEnergyKwh: 6000,
      avgWaterLiters: 3000,
      avgWasteTons: 30,
    },
    escritorio: {
      avgEnergyKwh: 3000,
      avgWaterLiters: 1000,
      avgWasteTons: 20,
    },
    coworking: {
      avgEnergyKwh: 4000,
      avgWaterLiters: 1500,
      avgWasteTons: 25,
    },
  };

  return benchmarks[segment] || benchmarks.varejo;
}
