import { PDFDocument, rgb, PDFPage } from "pdf-lib";
import * as db from "../db";

type ReportData = {
  companyName: string;
  period: string;
  metrics: {
    energyKwh: number;
    waterLiters: number;
    wasteTons: number;
    carbonTons: number;
  };
  esgScore: number;
  recommendations: string[];
};

class PDFService {
  /**
   * Generate a PDF report for a company
   */
  async generateReport(companyId: number): Promise<Buffer> {
    try {
      // Fetch company and metrics data
      const company = await db.getCompanyById(companyId);
      if (!company) {
        throw new Error("Company not found");
      }

      const metrics = await db.getMetricsForCompany(companyId, 30);
      const latestMetric = metrics[metrics.length - 1];

      // Create PDF document
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595, 842]); // A4 size
      const { width, height } = page.getSize();

      // Draw header
      this.drawHeader(page, width, height, company.name);

      // Draw metrics section
      this.drawMetricsSection(
        page,
        width,
        height,
        latestMetric || {
          energyKwh: 0,
          waterLiters: 0,
          wasteTons: 0,
          carbonTons: 0,
        }
      );

      // Draw ESG score
      this.drawESGScore(page, width, height, company.esgScore || 0);

      // Draw recommendations
      this.drawRecommendations(page, width, height, [
        "Implementar painéis solares para reduzir consumo de energia",
        "Otimizar sistemas de irrigação para conservar água",
        "Implementar programa de reciclagem",
      ]);

      // Draw footer
      this.drawFooter(page, width, height);

      // Convert to bytes
      const pdfBytes = await pdfDoc.save();
      return Buffer.from(pdfBytes);
    } catch (error) {
      console.error("[PDF] Error generating report:", error);
      throw error;
    }
  }

  private drawHeader(page: PDFPage, width: number, height: number, companyName: string) {
    const { height: pageHeight } = page.getSize();

    // Draw background
    page.drawRectangle({
      x: 0,
      y: pageHeight - 100,
      width,
      height: 100,
      color: rgb(0.06, 0.72, 0.51), // Green color
    });

    // Draw title
    page.drawText("Relatório ESG", {
      x: 40,
      y: pageHeight - 50,
      size: 28,
      color: rgb(1, 1, 1),
      font: undefined,
    });

    // Draw company name
    page.drawText(`Empresa: ${companyName}`, {
      x: 40,
      y: pageHeight - 75,
      size: 12,
      color: rgb(1, 1, 1),
    });

    // Draw date
    page.drawText(`Data: ${new Date().toLocaleDateString("pt-BR")}`, {
      x: width - 150,
      y: pageHeight - 75,
      size: 12,
      color: rgb(1, 1, 1),
    });
  }

  private drawMetricsSection(
    page: PDFPage,
    width: number,
    height: number,
    metrics: {
      energyKwh: number | null;
      waterLiters: number | null;
      wasteTons: number | null;
      carbonTons: number | null;
    }
  ) {
    const { height: pageHeight } = page.getSize();
    let y = pageHeight - 150;

    // Title
    page.drawText("Métricas de Consumo", {
      x: 40,
      y,
      size: 16,
      color: rgb(0, 0, 0),
    });

    y -= 30;

    // Metrics table
    const metricLabels = [
      { label: "Energia (kWh)", value: (metrics.energyKwh ?? 0).toFixed(2) },
      { label: "Água (L)", value: (metrics.waterLiters ?? 0).toFixed(2) },
      { label: "Resíduos (ton)", value: (metrics.wasteTons ?? 0).toFixed(2) },
      { label: "Carbono (ton)", value: (metrics.carbonTons ?? 0).toFixed(2) },
    ];

    metricLabels.forEach((metric, index) => {
      const yPos = y - index * 25;

      // Draw metric label
      page.drawText(metric.label, {
        x: 40,
        y: yPos,
        size: 12,
        color: rgb(0.3, 0.3, 0.3),
      });

      // Draw metric value
      page.drawText(metric.value, {
        x: 300,
        y: yPos,
        size: 12,
        color: rgb(0, 0, 0),
      });

      // Draw separator line
      page.drawLine({
        start: { x: 40, y: yPos - 5 },
        end: { x: width - 40, y: yPos - 5 },
        color: rgb(0.9, 0.9, 0.9),
      });
    });
  }

  private drawESGScore(page: PDFPage, width: number, height: number, score: number) {
    const { height: pageHeight } = page.getSize();
    let y = pageHeight - 300;

    // Title
    page.drawText("Score ESG", {
      x: 40,
      y,
      size: 16,
      color: rgb(0, 0, 0),
    });

    y -= 40;

    // Draw score box
    page.drawRectangle({
      x: 40,
      y: y - 40,
      width: 100,
      height: 60,
      color: rgb(0.06, 0.72, 0.51),
      borderColor: rgb(0.06, 0.72, 0.51),
      borderWidth: 2,
    });

    // Draw score text
    page.drawText(score.toString(), {
      x: 60,
      y: y - 20,
      size: 32,
      color: rgb(1, 1, 1),
    });

    page.drawText("de 100", {
      x: 50,
      y: y - 35,
      size: 10,
      color: rgb(1, 1, 1),
    });
  }

  private drawRecommendations(page: PDFPage, width: number, height: number, recommendations: string[]) {
    const { height: pageHeight } = page.getSize();
    let y = pageHeight - 400;

    // Title
    page.drawText("Recomendações", {
      x: 40,
      y,
      size: 16,
      color: rgb(0, 0, 0),
    });

    y -= 30;

    // Draw recommendations
    recommendations.forEach((rec, index) => {
      const yPos = y - index * 30;

      // Draw bullet
      page.drawCircle({
        x: 50,
        y: yPos - 5,
        size: 3,
        color: rgb(0.06, 0.72, 0.51),
      });

      // Draw text (with word wrap)
      page.drawText(rec, {
        x: 65,
        y: yPos,
        size: 11,
        color: rgb(0.3, 0.3, 0.3),
        maxWidth: width - 105,
      });
    });
  }

  private drawFooter(page: PDFPage, width: number, height: number) {
    const { height: pageHeight } = page.getSize();

    // Draw separator line
    page.drawLine({
      start: { x: 40, y: 50 },
      end: { x: width - 40, y: 50 },
      color: rgb(0.9, 0.9, 0.9),
    });

    // Draw footer text
    page.drawText("Ecolink - Monitoramento ESG Inteligente", {
      x: 40,
      y: 30,
      size: 10,
      color: rgb(0.6, 0.6, 0.6),
    });

    page.drawText(`Gerado em ${new Date().toLocaleString("pt-BR")}`, {
      x: width - 200,
      y: 30,
      size: 10,
      color: rgb(0.6, 0.6, 0.6),
    });
  }
}

export const pdfService = new PDFService();
