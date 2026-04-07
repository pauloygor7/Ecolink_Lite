/**
 * OCR Service for extracting data from utility bills
 * In production, this would integrate with Tesseract.js or AWS Textract
 */

export interface OcrResult {
  billType: string;
  extractedDate: Date | null;
  extractedValue: number | null;
  extractedUnit: string;
  confidence: number;
  rawText: string;
}

/**
 * Extract text from image using OCR
 * This is a placeholder - in production would use Tesseract.js or cloud service
 */
export async function extractTextFromImage(imageUrl: string): Promise<OcrResult> {
  // Placeholder implementation
  // In production: use Tesseract.js, AWS Textract, or Google Vision API
  
  return {
    billType: "energia",
    extractedDate: new Date(),
    extractedValue: 450,
    extractedUnit: "kWh",
    confidence: 85,
    rawText: "[OCR text would be extracted here]",
  };
}

/**
 * Parse OCR text to extract structured data
 */
export function parseOcrText(text: string): Partial<OcrResult> {
  const result: Partial<OcrResult> = {
    rawText: text,
    confidence: 0,
    extractedUnit: "kWh",
  };

  // Extract bill type
  if (text.toLowerCase().includes("energia") || text.toLowerCase().includes("eletricidade")) {
    result.billType = "energia";
    result.extractedUnit = "kWh";
  } else if (text.toLowerCase().includes("agua") || text.toLowerCase().includes("saneamento")) {
    result.billType = "agua";
    result.extractedUnit = "m³";
  } else if (text.toLowerCase().includes("gas")) {
    result.billType = "gas";
    result.extractedUnit = "m³";
  }

  // Extract date (common formats)
  const datePatterns = [
    /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,
    /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/,
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        const date = new Date(match[0]);
        if (!isNaN(date.getTime())) {
          result.extractedDate = date;
          break;
        }
      } catch {
        // Continue to next pattern
      }
    }
  }

  // Extract numeric value
  const numberPatterns = [
    /total[:\s]+([0-9.,]+)/i,
    /consumo[:\s]+([0-9.,]+)/i,
    /valor[:\s]+([0-9.,]+)/i,
    /([0-9.,]+)\s*(kwh|m³|m3|litros?)/i,
  ];

  for (const pattern of numberPatterns) {
    const match = text.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(",", "."));
      if (!isNaN(value) && value > 0) {
        result.extractedValue = Math.round(value);
        result.confidence = 75;
        break;
      }
    }
  }

  return result;
}

/**
 * Validate OCR extraction
 */
export function validateOcrExtraction(result: OcrResult): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!result.billType) {
    errors.push("Tipo de fatura não identificado");
  }

  if (!result.extractedValue || result.extractedValue <= 0) {
    errors.push("Valor não extraído corretamente");
  }

  if (result.confidence < 50) {
    errors.push("Confiança da extração muito baixa (< 50%)");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
