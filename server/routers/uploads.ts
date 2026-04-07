import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import * as db from "../db";
import { parseExcelFile, parseCSVFile, validateMetrics } from "../services/upload.service";
import { parseOcrText, validateOcrExtraction } from "../services/ocr.service";
import { uploadDataSchema, ocrExtractionSchema, confirmOcrSchema } from "../services/validation.service";

export const uploadsRouter = router({
  /**
   * Upload and process Excel/CSV file
   */
  uploadFile: protectedProcedure
    .input(z.object({
      fileName: z.string(),
      fileType: z.enum(["excel", "csv"]),
      fileBuffer: z.instanceof(Buffer),
    }))
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) throw new Error("Empresa não encontrada");

      // Create upload record
      const uploadId = await db.createDataUpload(company.id, ctx.user!.id, {
        fileName: input.fileName,
        fileType: input.fileType,
        fileSize: input.fileBuffer.length,
        status: "processing",
      });

      try {
        // Parse file
        let result;
        if (input.fileType === "excel") {
          result = parseExcelFile(input.fileBuffer);
        } else {
          result = parseCSVFile(input.fileBuffer);
        }

        if (!result.success) {
          await db.updateDataUploadStatus(uploadId as any, "failed", 0, result.recordsSkipped);
          return {
            success: false,
            message: "Erro ao processar arquivo",
            errors: result.errors,
          };
        }

        // Validate metrics
        const validation = validateMetrics(result.metrics);
        if (!validation.valid) {
          await db.updateDataUploadStatus(uploadId as any, "failed", 0, result.recordsSkipped);
          return {
            success: false,
            message: "Validação de dados falhou",
            errors: validation.errors,
          };
        }

        // Insert metrics into database
        for (const metric of result.metrics) {
          await db.addConsumptionMetric(company.id, {
            date: new Date(metric.date),
            energyKwh: metric.energyKwh || 0,
            waterLiters: metric.waterLiters || 0,
            wasteTons: metric.wasteTons || 0,
            carbonTons: metric.carbonTons || 0,
          } as any);
        }

        // Update upload status
        await db.updateDataUploadStatus(uploadId as any, "completed", result.recordsProcessed, result.recordsSkipped);

        return {
          success: true,
          message: `${result.recordsProcessed} registros importados com sucesso`,
          recordsProcessed: result.recordsProcessed,
          recordsSkipped: result.recordsSkipped,
        };
      } catch (error) {
        await db.updateDataUploadStatus(uploadId as any, "failed", 0, 0);
        return {
          success: false,
          message: "Erro ao processar arquivo",
          errors: [error instanceof Error ? error.message : "Erro desconhecido"],
        };
      }
    }),

  /**
   * Get upload history
   */
  getHistory: protectedProcedure.query(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) return [];

    return await db.getDataUploads(company.id);
  }),

  /**
   * Upload OCR image
   */
  uploadOcr: protectedProcedure
    .input(z.object({
      imageUrl: z.string(),
      billType: z.enum(["energia", "agua", "gas"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) throw new Error("Empresa não encontrada");

      try {
        // In production, would call actual OCR service
        // For now, simulate OCR extraction
        const ocrResult = {
          billType: input.billType,
          extractedDate: new Date(),
          extractedValue: 450,
          extractedUnit: input.billType === "agua" ? "m³" : "kWh",
          confidence: 85,
          rawText: "[OCR text would be extracted here]",
        };

        // Validate
        const validation = validateOcrExtraction(ocrResult);
        if (!validation.valid) {
          return {
            success: false,
            message: "Extração de OCR falhou",
            errors: validation.errors,
          };
        }

        // Save extraction
        const extractionId = await db.createOcrExtraction(company.id, ctx.user!.id, {
          imageUrl: input.imageUrl,
          billType: ocrResult.billType,
          extractedDate: ocrResult.extractedDate,
          extractedValue: ocrResult.extractedValue,
          extractedUnit: ocrResult.extractedUnit,
          confidence: ocrResult.confidence,
          ocrText: ocrResult.rawText,
          isConfirmed: 0,
        });

        return {
          success: true,
          extractionId,
          extractedValue: ocrResult.extractedValue,
          confidence: ocrResult.confidence,
          message: "Extração realizada com sucesso. Por favor, confirme o valor.",
        };
      } catch (error) {
        return {
          success: false,
          message: "Erro ao processar OCR",
          errors: [error instanceof Error ? error.message : "Erro desconhecido"],
        };
      }
    }),

  /**
   * Confirm OCR extraction
   */
  confirmOcr: protectedProcedure
    .input(z.object({
      extractionId: z.number(),
      confirmedValue: z.number().int().min(0),
    }))
    .mutation(async ({ ctx, input }) => {
      const company = await db.getCompanyByUserId(ctx.user!.id);
      if (!company) throw new Error("Empresa não encontrada");

      try {
        // Get extraction
        const extractions = await db.getOcrExtractions(company.id);
        const extraction = extractions.find((e) => e.id === input.extractionId);
        if (!extraction) throw new Error("Extração não encontrada");

        // Confirm extraction
        await db.confirmOcrExtraction(input.extractionId, input.confirmedValue);

        // Add metric
        await db.addConsumptionMetric(company.id, {
          date: extraction.extractedDate || new Date(),
          energyKwh: extraction.billType === "energia" ? input.confirmedValue : 0,
          waterLiters: extraction.billType === "agua" ? input.confirmedValue : 0,
          wasteTons: 0,
          carbonTons: 0,
        } as any);

        return {
          success: true,
          message: "Valor confirmado e métrica adicionada",
        };
      } catch (error) {
        return {
          success: false,
          message: "Erro ao confirmar OCR",
          errors: [error instanceof Error ? error.message : "Erro desconhecido"],
        };
      }
    }),

  /**
   * Get OCR extractions pending confirmation
   */
  getPendingOcr: protectedProcedure.query(async ({ ctx }) => {
    const company = await db.getCompanyByUserId(ctx.user!.id);
    if (!company) return [];

    const extractions = await db.getOcrExtractions(company.id);
    return extractions.filter((e) => !e.isConfirmed);
  }),
});
