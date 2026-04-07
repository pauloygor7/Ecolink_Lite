import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getOrCreateCompany, getCompanyByUserId, getMetricsForCompany, addChatMessage, getChatHistory, createAlert } from "./db";
import { invokeLLM } from "./_core/llm";
import { pdfService } from "./services/pdf.service";
import { emailService } from "./services/email.service";
import { companiesRouter } from "./routers/companies";
import { uploadsRouter } from "./routers/uploads";
import { metricsRouter } from "./routers/metrics";
import { aiRouter } from "./routers/ai";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Company and ESG features
  companies: companiesRouter,
  uploads: uploadsRouter,
  metrics: metricsRouter,
  ai: aiRouter,

  // Notifications and Reports
  reports: router({
    generateReport: protectedProcedure
      .input(z.object({
        format: z.enum(["pdf", "image", "email"]).default("pdf"),
        days: z.number().default(30),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await getCompanyByUserId(ctx.user.id);
        if (!company) throw new Error("Company not found");

        // Get metrics for the report
        const metrics = await getMetricsForCompany(company.id, input.days);
        
        // Calculate statistics
        const totalEnergy = metrics.reduce((sum, m) => sum + (m.energyKwh || 0), 0);
        const totalWater = metrics.reduce((sum, m) => sum + (m.waterLiters || 0), 0);
        const avgEnergy = totalEnergy / Math.max(metrics.length, 1);
        const avgWater = totalWater / Math.max(metrics.length, 1);
        
        // Generate report content
        const reportContent = {
          company: company.name,
          period: `${input.days} dias`,
          generatedAt: new Date().toISOString(),
          metrics: {
            totalEnergy,
            avgEnergy: Math.round(avgEnergy),
            totalWater,
            avgWater: Math.round(avgWater),
            esgScore: company.esgScore,
          },
          recommendations: [
            "Considere instalar painéis solares para reduzir custos de energia em até 40%",
            "Implemente sistema de reuso de água para reduzir consumo em 30%",
            "Realize auditoria de eficiência energética trimestral",
          ],
        };

        return {
          success: true,
          report: reportContent,
          format: input.format,
        };
      }),

    sendAlert: protectedProcedure
      .input(z.object({
        type: z.enum(["high_consumption", "critical_opportunity", "esg_milestone"]),
        metric: z.string().optional(),
        message: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await getCompanyByUserId(ctx.user.id);
        if (!company) throw new Error("Company not found");

        // Create alert in database
        await createAlert(
          company.id,
          input.type,
          input.metric,
          undefined,
          undefined,
          input.message
        );

        // Send email alert
        const emailSent = await emailService.sendAlert(
          ctx.user.email || "admin@company.com",
          company.name,
          input.type === "high_consumption" ? "Consumo Elevado" : "Oportunidade Crítica",
          input.message
        );

        return { success: true, alertId: Date.now(), emailSent };
      }),
  }),
});

export type AppRouter = typeof appRouter;
