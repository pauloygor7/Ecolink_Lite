import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import * as db from "../db";
import { invokeLLM } from "../_core/llm";
import { getSegmentBenchmarks, calculateEsgScore } from "../services/validation.service";

export const aiRouter = router({
  /**
   * Get AI insights for company
   */
  getInsights: protectedProcedure.query(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) return [];

    return await db.getAiInsights(company.id);
  }),

  /**
   * Generate insights based on metrics
   */
  generateInsights: protectedProcedure.mutation(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) throw new Error("Empresa não encontrada");

    // Get recent metrics
    const metrics = await db.getMetricsForCompany(company.id, 30);
    if (metrics.length === 0) {
      return { success: false, message: "Nenhuma métrica disponível" };
    }

    // Get company segment
    const segment = await db.getCompanySegment(company.id);
    const benchmarks = segment ? getSegmentBenchmarks(segment.segment) : getSegmentBenchmarks("varejo");

    // Calculate average consumption
    const avgEnergy = metrics.reduce((sum, m) => sum + (m.energyKwh || 0), 0) / metrics.length;
    const avgWater = metrics.reduce((sum, m) => sum + (m.waterLiters || 0), 0) / metrics.length;

    // Generate insights with AI
    const prompt = `
      Você é um especialista em sustentabilidade corporativa. Analise os dados de consumo de uma empresa e gere insights acionáveis.

      Dados da Empresa:
      - Nome: ${company.name}
      - Segmento: ${segment?.segment || "varejo"}
      - Consumo médio de energia: ${Math.round(avgEnergy)} kWh
      - Consumo médio de água: ${Math.round(avgWater)} litros
      - Benchmark do segmento (energia): ${benchmarks.avgEnergyKwh} kWh
      - Benchmark do segmento (água): ${benchmarks.avgWaterLiters} litros

      Gere 3 insights em JSON com a seguinte estrutura:
      [
        {
          "title": "Título do insight",
          "description": "Descrição detalhada",
          "type": "trend|anomaly|recommendation|opportunity",
          "priority": "low|medium|high|critical",
          "potentialSavings": 1000
        }
      ]

      Responda APENAS com o JSON, sem explicações adicionais.
    `;

    try {
      const response = await invokeLLM({
        messages: [
          { role: "system", content: "Você é um especialista em ESG e sustentabilidade." },
          { role: "user", content: prompt },
        ],
      });

      const content = response.choices[0]?.message.content;
      if (typeof content !== "string") throw new Error("Invalid response");
      
      // Remove markdown formatting if present
      let jsonString = content.trim();
      if (jsonString.startsWith("```json")) {
        jsonString = jsonString.replace(/^```json\n?/, "").replace(/\n?```$/, "");
      } else if (jsonString.startsWith("```")) {
        jsonString = jsonString.replace(/^```\n?/, "").replace(/\n?```$/, "");
      }
      
      const insights = JSON.parse(jsonString);

      // Save insights
      for (const insight of insights) {
        await db.createAiInsight(company.id, {
          insightType: insight.type,
          title: insight.title,
          description: insight.description,
          priority: insight.priority,
          potentialSavings: insight.potentialSavings,
        });
      }

      return { success: true, message: "Insights gerados com sucesso", count: insights.length };
    } catch (error) {
      console.error("Error generating insights:", error);
      return { success: false, message: "Erro ao gerar insights" };
    }
  }),

  /**
   * Get recommendations for company
   */
  getRecommendations: protectedProcedure.query(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) return [];

    const insights = await db.getAiInsights(company.id);
    return insights.filter((i) => i.insightType === "recommendation" || i.insightType === "opportunity");
  }),
});
