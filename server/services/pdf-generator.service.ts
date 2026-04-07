import { PDFDocument, PDFPage, rgb } from "pdf-lib";
import { ConsumptionMetric } from "../../drizzle/schema";

interface ReportData {
  companyName: string;
  period: number;
  metrics: ConsumptionMetric[];
  esgScore: number;
  recommendations: string[];
}

export class PdfGeneratorService {
  /**
   * Generate ESG Report PDF
   */
  static async generateEsgReport(data: ReportData): Promise<Buffer> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]); // Letter size
    const { height, width } = page.getSize();

    let yPosition = height - 50;

    // Title
    page.drawText("RELATÓRIO ESG", {
      x: 50,
      y: yPosition,
      size: 24,
      color: rgb(0.1, 0.6, 0.3), // Green
      font: await pdfDoc.embedFont("Helvetica-Bold"),
    });

    yPosition -= 40;

    // Company Info
    page.drawText(`Empresa: ${data.companyName}`, {
      x: 50,
      y: yPosition,
      size: 12,
      color: rgb(0, 0, 0),
    });

    yPosition -= 20;

    page.drawText(`Período: ${data.period} dias`, {
      x: 50,
      y: yPosition,
      size: 12,
      color: rgb(0, 0, 0),
    });

    yPosition -= 20;

    page.drawText(`Data do Relatório: ${new Date().toLocaleDateString("pt-BR")}`, {
      x: 50,
      y: yPosition,
      size: 12,
      color: rgb(0, 0, 0),
    });

    yPosition -= 40;

    // ESG Score
    page.drawText("ESG Score", {
      x: 50,
      y: yPosition,
      size: 16,
      color: rgb(0.1, 0.6, 0.3),
      font: await pdfDoc.embedFont("Helvetica-Bold"),
    });

    yPosition -= 25;

    page.drawText(`${Math.round(data.esgScore)}/100`, {
      x: 50,
      y: yPosition,
      size: 20,
      color: rgb(0.1, 0.6, 0.3),
      font: await pdfDoc.embedFont("Helvetica-Bold"),
    });

    yPosition -= 35;

    // Metrics Summary
    page.drawText("Resumo de Consumo", {
      x: 50,
      y: yPosition,
      size: 16,
      color: rgb(0.1, 0.6, 0.3),
      font: await pdfDoc.embedFont("Helvetica-Bold"),
    });

    yPosition -= 25;

    const totalEnergy = data.metrics.reduce((sum, m) => sum + (m.energyKwh || 0), 0);
    const totalWater = data.metrics.reduce((sum, m) => sum + (m.waterLiters || 0), 0);
    const avgEnergy = totalEnergy / Math.max(data.metrics.length, 1);
    const avgWater = totalWater / Math.max(data.metrics.length, 1);

    page.drawText(`Energia Total: ${Math.round(totalEnergy)} kWh`, {
      x: 50,
      y: yPosition,
      size: 11,
      color: rgb(0, 0, 0),
    });

    yPosition -= 18;

    page.drawText(`Energia Média: ${Math.round(avgEnergy)} kWh/dia`, {
      x: 50,
      y: yPosition,
      size: 11,
      color: rgb(0, 0, 0),
    });

    yPosition -= 18;

    page.drawText(`Água Total: ${Math.round(totalWater / 1000)} mil litros`, {
      x: 50,
      y: yPosition,
      size: 11,
      color: rgb(0, 0, 0),
    });

    yPosition -= 18;

    page.drawText(`Água Média: ${Math.round(avgWater)} L/dia`, {
      x: 50,
      y: yPosition,
      size: 11,
      color: rgb(0, 0, 0),
    });

    yPosition -= 35;

    // Recommendations
    page.drawText("Recomendações", {
      x: 50,
      y: yPosition,
      size: 16,
      color: rgb(0.1, 0.6, 0.3),
      font: await pdfDoc.embedFont("Helvetica-Bold"),
    });

    yPosition -= 25;

    for (const rec of data.recommendations.slice(0, 5)) {
      if (yPosition < 50) {
        // Add new page if needed
        const newPage = pdfDoc.addPage([612, 792]);
        yPosition = height - 50;
      }

      // Truncate recommendation if too long
      const truncatedRec = rec.length > 80 ? rec.substring(0, 77) + '...' : rec;
      page.drawText(`• ${truncatedRec}`, {
        x: 50,
        y: yPosition,
        size: 10,
        color: rgb(0, 0, 0),
      });

      yPosition -= 20;
    }

    // Footer
    page.drawText("Ecolink - Plataforma de Gestão ESG", {
      x: 50,
      y: 20,
      size: 9,
      color: rgb(0.5, 0.5, 0.5),
    });

    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
  }

  /**
   * Generate Consumption Report PDF
   */
  static async generateConsumptionReport(data: ReportData): Promise<Buffer> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]);
    const { height } = page.getSize();

    let yPosition = height - 50;

    // Title
    page.drawText("RELATÓRIO DE CONSUMO", {
      x: 50,
      y: yPosition,
      size: 24,
      color: rgb(0.1, 0.4, 0.8), // Blue
      font: await pdfDoc.embedFont("Helvetica-Bold"),
    });

    yPosition -= 40;

    // Company Info
    page.drawText(`${data.companyName} - ${data.period} dias`, {
      x: 50,
      y: yPosition,
      size: 12,
      color: rgb(0, 0, 0),
    });

    yPosition -= 30;

    // Metrics Table
    const metrics = data.metrics.slice(-10); // Last 10 records

    // Table header
    page.drawText("Data", { x: 50, y: yPosition, size: 10, color: rgb(1, 1, 1) });
    page.drawText("Energia (kWh)", { x: 150, y: yPosition, size: 10, color: rgb(1, 1, 1) });
    page.drawText("Água (L)", { x: 300, y: yPosition, size: 10, color: rgb(1, 1, 1) });
    page.drawText("Resíduos (t)", { x: 450, y: yPosition, size: 10, color: rgb(1, 1, 1) });

    // Draw header background
    page.drawRectangle({
      x: 40,
      y: yPosition - 15,
      width: 532,
      height: 20,
      color: rgb(0.1, 0.6, 0.3),
    });

    yPosition -= 35;

    // Table rows
    for (const metric of metrics) {
      const date = new Date(metric.date).toLocaleDateString("pt-BR");
      page.drawText(date, { x: 50, y: yPosition, size: 9, color: rgb(0, 0, 0) });
      page.drawText(`${Math.round(metric.energyKwh || 0)}`, { x: 150, y: yPosition, size: 9, color: rgb(0, 0, 0) });
      page.drawText(`${Math.round(metric.waterLiters || 0)}`, { x: 300, y: yPosition, size: 9, color: rgb(0, 0, 0) });
      page.drawText(`${(metric.wasteTons || 0).toFixed(2)}`, { x: 450, y: yPosition, size: 9, color: rgb(0, 0, 0) });

      yPosition -= 18;
    }

    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
  }
}
