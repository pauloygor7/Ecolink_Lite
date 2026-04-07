import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import * as db from "../db";
import { createMetricSchema } from "../services/validation.service";

export const metricsRouter = router({
  /**
   * Get metrics for period
   */
  getForPeriod: protectedProcedure
    .input(z.object({ days: z.number().int().min(1).max(365).default(30) }))
    .query(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) return [];

      return await db.getMetricsForCompany(company.id, input.days);
    }),

  /**
   * Add consumption metric
   */
  add: protectedProcedure
    .input(createMetricSchema)
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) throw new Error("Empresa não encontrada");

      await db.addConsumptionMetric(company.id, {
        date: new Date(input.date),
        energyKwh: input.energyKwh,
        waterLiters: input.waterLiters,
        wasteTons: input.wasteTons,
        carbonTons: input.carbonTons,
      } as any);

      return { success: true, message: "Métrica adicionada com sucesso" };
    }),

  /**
   * Get latest metrics
   */
  getRecent: protectedProcedure
    .input(z.object({ days: z.number().int().min(1).default(30) }))
    .query(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) return [];

      return await db.getMetricsForCompany(company.id, input.days);
    }),
});
