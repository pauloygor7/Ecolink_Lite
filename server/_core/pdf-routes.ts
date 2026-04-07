import type { Express, Request, Response } from "express";
import { pdfService } from "../services/pdf.service";
import { PdfGeneratorService } from "../services/pdf-generator.service";
import { sdk } from "./sdk";
import * as db from "../db";

export function registerPDFRoutes(app: Express) {
  /**
   * Download PDF report for a company
   * GET /api/reports/download/:companyId
   */
  app.get("/api/reports/download/:companyId", async (req: Request, res: Response) => {
    try {
      // Authenticate user
      const user = await sdk.authenticateRequest(req);
      if (!user) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      // Verify user owns this company
      const companyId = parseInt(req.params.companyId, 10);
      const company = await db.getCompanyById(companyId);

      if (!company || company.userId !== user.id) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      // Get metrics for report
      const metrics = await db.getMetricsForCompany(companyId, 30);
      
      // Generate PDF
      const pdfBuffer = await PdfGeneratorService.generateEsgReport({
        companyName: company.name,
        period: 30,
        metrics: metrics as any,
        esgScore: company.esgScore || 0,
        recommendations: [
          "Instalar painéis solares para reduzir custos de energia",
          "Implementar sistema de reuso de água",
          "Realizar auditoria de eficiência energética",
          "Treinar equipe em práticas sustentáveis",
          "Monitorar consumo em tempo real",
        ],
      });

      // Set response headers
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="relatorio-esg-${company.name}-${new Date().toISOString().split("T")[0]}.pdf"`
      );
      res.setHeader("Content-Length", pdfBuffer.length);

      // Send PDF
      res.send(pdfBuffer);
    } catch (error) {
      console.error("[PDF Routes] Error downloading report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  /**
   * Stream PDF report for a company (for preview)
   * GET /api/reports/preview/:companyId
   */
  app.get("/api/reports/preview/:companyId", async (req: Request, res: Response) => {
    try {
      // Authenticate user
      const user = await sdk.authenticateRequest(req);
      if (!user) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      // Verify user owns this company
      const companyId = parseInt(req.params.companyId, 10);
      const company = await db.getCompanyById(companyId);

      if (!company || company.userId !== user.id) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      // Get metrics for report
      const metrics = await db.getMetricsForCompany(companyId, 30);
      
      // Generate PDF
      const pdfBuffer = await PdfGeneratorService.generateEsgReport({
        companyName: company.name,
        period: 30,
        metrics: metrics as any,
        esgScore: company.esgScore || 0,
        recommendations: [
          "Instalar painéis solares para reduzir custos de energia",
          "Implementar sistema de reuso de água",
          "Realizar auditoria de eficiência energética",
          "Treinar equipe em práticas sustentáveis",
          "Monitorar consumo em tempo real",
        ],
      });

      // Set response headers for inline display
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "inline");
      res.setHeader("Content-Length", pdfBuffer.length);

      // Send PDF
      res.send(pdfBuffer);
    } catch (error) {
      console.error("[PDF Routes] Error previewing report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });
}
