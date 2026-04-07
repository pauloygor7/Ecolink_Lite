import cron, { type ScheduledTask } from "node-cron";
import * as db from "../db";
import { emailService } from "./email.service";

type ScheduledJob = {
  id: string;
  task: ScheduledTask;
};

class SchedulerService {
  private jobs: Map<string, ScheduledJob> = new Map();

  /**
   * Start the scheduler service
   * This runs periodically to check for consumption alerts
   */
  start() {
    console.log("[Scheduler] Starting scheduler service");

    // Run every hour to check for consumption alerts
    const checkAlertsJob = cron.schedule("0 * * * *", async () => {
      await this.checkConsumptionAlerts();
    });

    this.jobs.set("checkAlerts", { id: "checkAlerts", task: checkAlertsJob });

    // Run daily at 9 AM to send summary reports
    const sendReportsJob = cron.schedule("0 9 * * *", async () => {
      await this.sendDailySummaries();
    });

    this.jobs.set("sendReports", { id: "sendReports", task: sendReportsJob });

    console.log("[Scheduler] Scheduler service started with 2 jobs");
  }

  /**
   * Stop the scheduler service
   */
  stop() {
    console.log("[Scheduler] Stopping scheduler service");
    this.jobs.forEach((job) => {
      job.task.stop();
    });
    this.jobs.clear();
  }

  /**
   * Check consumption alerts for all companies
   */
  private async checkConsumptionAlerts() {
    try {
      console.log("[Scheduler] Checking consumption alerts...");

      // Get all companies (this would require a new db function)
      // For now, this is a placeholder that demonstrates the pattern
      // In production, you'd query all companies and their recent metrics

      const mockCompanies = [
        {
          id: 1,
          name: "Test Company",
          email: "admin@company.com",
          energyTarget: 5000,
          waterTarget: 10000,
        },
      ];

      for (const company of mockCompanies) {
        // Check if recent consumption exceeds targets
        const recentMetrics = await db.getMetricsForCompany(company.id);

        if (recentMetrics && recentMetrics.length > 0) {
          const latest = recentMetrics[recentMetrics.length - 1];

          // Check energy consumption
          if (latest && latest.energyKwh && latest.energyKwh > company.energyTarget * 1.1) {
            // 10% above target
            await emailService.sendAlert(
              company.email,
              company.name,
              "Consumo de Energia Elevado",
              `Seu consumo de energia (${latest.energyKwh} kWh) ultrapassou 10% da meta (${company.energyTarget} kWh). Considere otimizar o uso de energia.`
            );

            // Create alert in database
            await db.createAlert(
              company.id,
              "high_consumption",
              "energy",
              latest.energyKwh,
              company.energyTarget,
              `Consumo de energia elevado: ${latest.energyKwh} kWh`
            );
          }

          // Check water consumption
          if (latest && latest.waterLiters && latest.waterLiters > company.waterTarget * 1.1) {
            // 10% above target
            await emailService.sendAlert(
              company.email,
              company.name,
              "Consumo de Água Elevado",
              `Seu consumo de água (${latest.waterLiters} L) ultrapassou 10% da meta (${company.waterTarget} L). Considere implementar medidas de conservação.`
            );

            // Create alert in database
            await db.createAlert(
              company.id,
              "high_consumption",
              "water",
              latest.waterLiters,
              company.waterTarget,
              `Consumo de água elevado: ${latest.waterLiters} L`
            );
          }
        }
      }

      console.log("[Scheduler] Consumption alerts check completed");
    } catch (error) {
      console.error("[Scheduler] Error checking consumption alerts:", error);
    }
  }

  /**
   * Send daily summary reports
   */
  private async sendDailySummaries() {
    try {
      console.log("[Scheduler] Sending daily summaries...");

      // This would query all companies and send them daily reports
      // For now, this is a placeholder

      console.log("[Scheduler] Daily summaries sent");
    } catch (error) {
      console.error("[Scheduler] Error sending daily summaries:", error);
    }
  }

  /**
   * Create a custom scheduled task
   */
  createTask(id: string, cronExpression: string, callback: () => Promise<void>) {
    try {
      const task = cron.schedule(cronExpression, callback);
      this.jobs.set(id, { id, task });
      console.log(`[Scheduler] Created task: ${id}`);
      return true;
    } catch (error) {
      console.error(`[Scheduler] Failed to create task ${id}:`, error);
      return false;
    }
  }

  /**
   * Remove a scheduled task
   */
  removeTask(id: string) {
    const job = this.jobs.get(id);
    if (job) {
      job.task.stop();
      this.jobs.delete(id);
      console.log(`[Scheduler] Removed task: ${id}`);
      return true;
    }
    return false;
  }
}

export const schedulerService = new SchedulerService();
