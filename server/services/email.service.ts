import nodemailer from "nodemailer";
import { ENV } from "../_core/env";

type EmailOptions = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    // Configure email transporter based on environment
    if (process.env.NODE_ENV === "production") {
      // In production, use AWS SES or SendGrid
      // For now, using nodemailer SMTP (configure with your email provider)
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    } else {
      // Development: use test account or log emails
      console.log("[Email] Running in development mode - emails will be logged");
    }
  }

  async sendAlert(email: string, companyName: string, alertType: string, details: string): Promise<boolean> {
    try {
      const subject = `🚨 Alerta ESG - ${alertType}`;
      const html = this.generateAlertTemplate(companyName, alertType, details);

      if (process.env.NODE_ENV === "production" && this.transporter) {
        await this.transporter.sendMail({
          from: process.env.SMTP_FROM || "noreply@ecolink.com",
          to: email,
          subject,
          html,
          text: `Alerta: ${alertType}\n\n${details}`,
        });
        console.log(`[Email] Alert sent to ${email}`);
        return true;
      } else {
        // Development: log the email
        console.log(`[Email] Development mode - Alert email for ${email}:`);
        console.log(`Subject: ${subject}`);
        console.log(`HTML: ${html}`);
        return true;
      }
    } catch (error) {
      console.error("[Email] Failed to send alert:", error);
      return false;
    }
  }

  async sendReportEmail(email: string, companyName: string, reportUrl: string): Promise<boolean> {
    try {
      const subject = `📊 Seu Relatório ESG - ${new Date().toLocaleDateString("pt-BR")}`;
      const html = this.generateReportTemplate(companyName, reportUrl);

      if (process.env.NODE_ENV === "production" && this.transporter) {
        await this.transporter.sendMail({
          from: process.env.SMTP_FROM || "noreply@ecolink.com",
          to: email,
          subject,
          html,
          text: `Seu relatório ESG está pronto: ${reportUrl}`,
        });
        console.log(`[Email] Report sent to ${email}`);
        return true;
      } else {
        console.log(`[Email] Development mode - Report email for ${email}:`);
        console.log(`Subject: ${subject}`);
        console.log(`Report URL: ${reportUrl}`);
        return true;
      }
    } catch (error) {
      console.error("[Email] Failed to send report:", error);
      return false;
    }
  }

  private generateAlertTemplate(companyName: string, alertType: string, details: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #0ea5e9 100%); color: white; padding: 20px; border-radius: 8px; }
            .content { padding: 20px; background: #f9fafb; border-radius: 8px; margin-top: 20px; }
            .footer { text-align: center; margin-top: 20px; color: #999; font-size: 12px; }
            .alert-badge { display: inline-block; background: #ef4444; color: white; padding: 5px 10px; border-radius: 4px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚨 Alerta de Sustentabilidade</h1>
              <p>Empresa: ${companyName}</p>
            </div>
            <div class="content">
              <p><span class="alert-badge">${alertType}</span></p>
              <p>${details}</p>
              <p>Acesse seu dashboard para mais detalhes e recomendações.</p>
            </div>
            <div class="footer">
              <p>Ecolink - Monitoramento ESG Inteligente</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private generateReportTemplate(companyName: string, reportUrl: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #0ea5e9 100%); color: white; padding: 20px; border-radius: 8px; }
            .content { padding: 20px; background: #f9fafb; border-radius: 8px; margin-top: 20px; }
            .button { display: inline-block; background: #0ea5e9; color: white; padding: 10px 20px; border-radius: 4px; text-decoration: none; margin-top: 15px; }
            .footer { text-align: center; margin-top: 20px; color: #999; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📊 Seu Relatório ESG</h1>
              <p>Empresa: ${companyName}</p>
            </div>
            <div class="content">
              <p>Seu relatório ESG de sustentabilidade está pronto!</p>
              <p>Clique no botão abaixo para visualizar e baixar seu relatório:</p>
              <a href="${reportUrl}" class="button">Ver Relatório</a>
            </div>
            <div class="footer">
              <p>Ecolink - Monitoramento ESG Inteligente</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();
