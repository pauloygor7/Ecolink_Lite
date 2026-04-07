import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText, Mail, Image as ImageIcon, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Reports() {
  const [selectedFormat, setSelectedFormat] = useState<"pdf" | "image" | "email">("pdf");
  const [days, setDays] = useState(30);

  const generateReport = trpc.reports.generateReport.useMutation({
    onSuccess: async (data) => {
      // Handle report generation success
      console.log("Report generated:", data);
      
      // Download PDF via HTTP endpoint
      if (data.format === "pdf") {
        try {
          const response = await fetch(`/api/reports/download/1`, {
            method: "GET",
            credentials: "include",
          });
          
          if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `relatorio-esg-${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
          }
        } catch (error) {
          console.error("Error downloading PDF:", error);
        }
      }
    },
  });

  const handleGenerateReport = () => {
    generateReport.mutate({
      format: selectedFormat,
      days,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Relatórios ESG</h1>
        <p className="text-muted-foreground mt-2">
          Gere e compartilhe relatórios personalizados de sustentabilidade
        </p>
      </div>

      {/* Report Generator */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-foreground mb-6">Gerar Novo Relatório</h2>

        <div className="space-y-6">
          {/* Format Selection */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">
              Formato do Relatório
            </label>
            <Tabs value={selectedFormat} onValueChange={(v) => setSelectedFormat(v as any)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pdf" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  PDF
                </TabsTrigger>
                <TabsTrigger value="image" className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Imagem
                </TabsTrigger>
                <TabsTrigger value="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Period Selection */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">
              Período (dias)
            </label>
            <div className="flex gap-2">
              {[7, 30, 90, 365].map((d) => (
                <Button
                  key={d}
                  variant={days === d ? "default" : "outline"}
                  onClick={() => setDays(d)}
                  disabled={generateReport.isPending}
                >
                  {d} dias
                </Button>
              ))}
            </div>
          </div>

          {/* Format Description */}
          <div className="bg-muted/30 p-4 rounded-lg">
            <p className="text-sm text-foreground font-medium mb-2">
              {selectedFormat === "pdf" && "📄 PDF"}
              {selectedFormat === "image" && "🖼️ Imagem"}
              {selectedFormat === "email" && "📧 Email"}
            </p>
            <p className="text-sm text-muted-foreground">
              {selectedFormat === "pdf" && "Relatório profissional em PDF com gráficos e análises detalhadas"}
              {selectedFormat === "image" && "Imagem compartilhável com resumo visual dos dados ESG"}
              {selectedFormat === "email" && "Enviar relatório por email para sua caixa de entrada"}
            </p>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerateReport}
            disabled={generateReport.isPending}
            className="w-full"
            size="lg"
          >
            {generateReport.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Gerar Relatório
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Recent Reports */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">Relatórios Recentes</h2>
        <div className="space-y-3">
          {[
            { date: "04/04/2026", period: "30 dias", format: "PDF", size: "2.4 MB" },
            { date: "25/03/2026", period: "30 dias", format: "PDF", size: "2.3 MB" },
            { date: "20/03/2026", period: "7 dias", format: "Imagem", size: "1.8 MB" },
          ].map((report, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/30 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Relatório ESG - {report.period}</p>
                  <p className="text-xs text-muted-foreground">{report.date} • {report.format} • {report.size}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Report Preview */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">Visualização do Relatório</h2>
        <div className="bg-muted/30 rounded-lg p-6 space-y-4">
          <div>
            <h3 className="font-semibold text-foreground mb-2">Resumo Executivo</h3>
            <p className="text-sm text-muted-foreground">
              Sua empresa apresenta um score ESG de 75/100, com destaque para a redução de 15% no consumo de energia
              nos últimos 30 dias. Recomendamos continuar com as iniciativas de sustentabilidade e considerar a
              implementação de painéis solares para maximizar a economia.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg">
              <p className="text-xs text-muted-foreground">Energia (kWh)</p>
              <p className="text-2xl font-bold text-primary mt-2">13,500</p>
              <p className="text-xs text-green-600 mt-1">↓ 15% vs mês anterior</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <p className="text-xs text-muted-foreground">Água (L)</p>
              <p className="text-2xl font-bold text-primary mt-2">9,600</p>
              <p className="text-xs text-green-600 mt-1">↓ 8% vs mês anterior</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <p className="text-xs text-muted-foreground">Score ESG</p>
              <p className="text-2xl font-bold text-accent mt-2">75</p>
              <p className="text-xs text-green-600 mt-1">↑ 5 pontos vs mês anterior</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-2">Recomendações</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Instalar painéis solares para reduzir custos em 40%</li>
              <li>✓ Implementar sistema de reuso de água</li>
              <li>✓ Realizar auditoria de eficiência energética trimestral</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
