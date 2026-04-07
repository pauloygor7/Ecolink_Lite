import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import * as db from "../db";
import { createSegmentSchema, createTargetSchema, updateCompanySchema } from "../services/validation.service";

export const companiesRouter = router({
  /**
   * Create a new company
   */
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Nome da empresa é obrigatório"),
        sector: z.string().optional(),
        employees: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user already has a company
      const existing = await db.getCompanyByUserId(ctx.user!.id);
      if (existing) throw new Error("Usuário já possui uma empresa");

      // Create new company
      const company = await db.getOrCreateCompany(
        ctx.user!.id,
        input.name,
        input.sector,
        input.employees
      );

      return company;
    }),

  /**
   * Get current user's company
   */
  getCurrent: protectedProcedure.query(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) return null;

    // Get segment info
    const segment = await db.getCompanySegment(company.id);
    const targets = await db.getConsumptionTargets(company.id);

    return {
      ...company,
      segment,
      targets,
    };
  }),

  /**
   * Update company information
   */
  update: protectedProcedure
    .input(updateCompanySchema)
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) throw new Error("Empresa não encontrada");

      // Note: Update functionality would be added to db.ts
      // For now, return the current company
      return company;
    }),

  /**
   * Set company segment
   */
  setSegment: protectedProcedure
    .input(createSegmentSchema)
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) throw new Error("Empresa não encontrada");

      const existing = await db.getCompanySegment(company.id);
      if (existing) {
        // Update existing - functionality would be added to db.ts
      } else {
        // Create new
        await db.createCompanySegment(company.id, input.segment, input.subsegment);
      }

      return await db.getCompanySegment(company.id);
    }),

  /**
   * Create consumption target
   */
  createTarget: protectedProcedure
    .input(createTargetSchema)
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) throw new Error("Empresa não encontrada");

      await db.createConsumptionTarget(company.id, input);
      return await db.getConsumptionTargets(company.id);
    }),

  /**
   * Get consumption targets
   */
  getTargets: protectedProcedure.query(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) return [];

    return await db.getConsumptionTargets(company.id);
  }),

  /**
   * Get company statistics
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) return null;

    // Get metrics for last 30 days
    const metrics = await db.getMetricsForCompany(company.id, 30);

    if (metrics.length === 0) {
      return {
        companyId: company.id,
        totalMetrics: 0,
        avgEnergy: 0,
        avgWater: 0,
        avgWaste: 0,
        avgCarbon: 0,
      };
    }

    const totalEnergy = metrics.reduce((sum, m) => sum + (m.energyKwh || 0), 0);
    const totalWater = metrics.reduce((sum, m) => sum + (m.waterLiters || 0), 0);
    const totalWaste = metrics.reduce((sum, m) => sum + (m.wasteTons || 0), 0);
    const totalCarbon = metrics.reduce((sum, m) => sum + (m.carbonTons || 0), 0);

    return {
      companyId: company.id,
      totalMetrics: metrics.length,
      avgEnergy: Math.round(totalEnergy / metrics.length),
      avgWater: Math.round(totalWater / metrics.length),
      avgWaste: Math.round(totalWaste / metrics.length),
      avgCarbon: Math.round(totalCarbon / metrics.length),
      totalEnergy,
      totalWater,
      totalWaste,
      totalCarbon,
    };
  }),
});
