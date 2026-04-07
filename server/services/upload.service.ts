import * as XLSX from "xlsx";

/**
 * Upload processing service
 */

export interface ParsedMetric {
  date: string;
  energyKwh: number;
  waterLiters: number;
  wasteTons: number;
  carbonTons: number;
}

export interface UploadResult {
  success: boolean;
  recordsProcessed: number;
  recordsSkipped: number;
  errors: string[];
  metrics: ParsedMetric[];
}

/**
 * Parse Excel file and extract consumption metrics
 */
export function parseExcelFile(buffer: Buffer): UploadResult {
  const errors: string[] = [];
  const metrics: ParsedMetric[] = [];
  let recordsSkipped = 0;

  try {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    if (!worksheet) {
      return {
        success: false,
        recordsProcessed: 0,
        recordsSkipped: 0,
        errors: ["Nenhuma planilha encontrada"],
        metrics: [],
      };
    }

    const data = XLSX.utils.sheet_to_json(worksheet);

    for (const row of data) {
      try {
        const metric = parseRow(row as Record<string, any>);
        if (metric) {
          metrics.push(metric);
        } else {
          recordsSkipped++;
        }
      } catch (error) {
        recordsSkipped++;
        errors.push(`Linha inválida: ${error instanceof Error ? error.message : "Erro desconhecido"}`);
      }
    }

    return {
      success: errors.length === 0 || metrics.length > 0,
      recordsProcessed: metrics.length,
      recordsSkipped,
      errors,
      metrics,
    };
  } catch (error) {
    return {
      success: false,
      recordsProcessed: 0,
      recordsSkipped: 0,
      errors: [`Erro ao processar arquivo: ${error instanceof Error ? error.message : "Erro desconhecido"}`],
      metrics: [],
    };
  }
}

/**
 * Parse CSV file and extract consumption metrics
 */
export function parseCSVFile(buffer: Buffer): UploadResult {
  const errors: string[] = [];
  const metrics: ParsedMetric[] = [];
  let recordsSkipped = 0;

  try {
    const text = buffer.toString("utf-8");
    const lines = text.split("\n").filter((line) => line.trim());

    if (lines.length < 2) {
      return {
        success: false,
        recordsProcessed: 0,
        recordsSkipped: 0,
        errors: ["Arquivo CSV vazio"],
        metrics: [],
      };
    }

    // Parse header
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());

    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      try {
        const values = lines[i].split(",").map((v) => v.trim());
        const row: Record<string, any> = {};

        headers.forEach((header, idx) => {
          row[header] = values[idx];
        });

        const metric = parseRow(row);
        if (metric) {
          metrics.push(metric);
        } else {
          recordsSkipped++;
        }
      } catch (error) {
        recordsSkipped++;
        errors.push(`Linha ${i + 1} inválida: ${error instanceof Error ? error.message : "Erro desconhecido"}`);
      }
    }

    return {
      success: errors.length === 0 || metrics.length > 0,
      recordsProcessed: metrics.length,
      recordsSkipped,
      errors,
      metrics,
    };
  } catch (error) {
    return {
      success: false,
      recordsProcessed: 0,
      recordsSkipped: 0,
      errors: [`Erro ao processar CSV: ${error instanceof Error ? error.message : "Erro desconhecido"}`],
      metrics: [],
    };
  }
}

/**
 * Parse a single row and extract metric
 */
function parseRow(row: Record<string, any>): ParsedMetric | null {
  // Try to find date column (common variations)
  const dateValue = row.data || row.date || row.Data || row.Data || row.data;
  if (!dateValue) {
    throw new Error("Coluna de data não encontrada");
  }

  // Parse date
  let date: Date;
  if (typeof dateValue === "number") {
    // Excel serial date
    date = new Date((dateValue - 25569) * 86400 * 1000);
  } else if (typeof dateValue === "string") {
    date = new Date(dateValue);
  } else {
    date = dateValue as Date;
  }

  if (isNaN(date.getTime())) {
    throw new Error(`Data inválida: ${dateValue}`);
  }

  // Try to find metric columns (common variations)
  const energyKwh = parseNumber(row.energia || row.energy || row.Energia || row.kWh || row.kwh || 0);
  const waterLiters = parseNumber(row.agua || row.water || row.Água || row.litros || row.liters || 0);
  const wasteTons = parseNumber(row.residuos || row.waste || row.Resíduos || row.tons || 0);
  const carbonTons = parseNumber(row.carbono || row.carbon || row.Carbono || row.co2 || 0);

  if (energyKwh === 0 && waterLiters === 0 && wasteTons === 0 && carbonTons === 0) {
    throw new Error("Nenhum valor de consumo encontrado");
  }

  return {
    date: date.toISOString(),
    energyKwh,
    waterLiters,
    wasteTons,
    carbonTons,
  };
}

/**
 * Parse number from various formats
 */
function parseNumber(value: any): number {
  if (typeof value === "number") return Math.max(0, value);
  if (typeof value === "string") {
    const parsed = parseFloat(value.replace(",", "."));
    return isNaN(parsed) ? 0 : Math.max(0, parsed);
  }
  return 0;
}

/**
 * Validate parsed metrics
 */
export function validateMetrics(metrics: ParsedMetric[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (metrics.length === 0) {
    errors.push("Nenhuma métrica válida encontrada");
    return { valid: false, errors };
  }

  for (let i = 0; i < metrics.length; i++) {
    const metric = metrics[i];

    // Validate date
    try {
      new Date(metric.date);
    } catch {
      errors.push(`Métrica ${i + 1}: Data inválida`);
    }

    // Validate values are numbers
    if (typeof metric.energyKwh !== "number" || metric.energyKwh < 0) {
      errors.push(`Métrica ${i + 1}: Energia deve ser um número positivo`);
    }

    if (typeof metric.waterLiters !== "number" || metric.waterLiters < 0) {
      errors.push(`Métrica ${i + 1}: Água deve ser um número positivo`);
    }

    // Check for duplicates
    const duplicates = metrics.filter(
      (m, idx) => idx !== i && new Date(m.date).toDateString() === new Date(metric.date).toDateString()
    );
    if (duplicates.length > 0) {
      errors.push(`Métrica ${i + 1}: Data duplicada`);
    }
  }

  return { valid: errors.length === 0, errors };
}
