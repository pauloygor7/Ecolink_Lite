import { Breadcrumb } from "@/components/Breadcrumb";
import { ContextualMenu, type ContextualAction } from "@/components/ContextualMenu";
import { BarChart3, Lightbulb } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Share2, Loader2, Calendar } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function EsgReports() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: company } = trpc.companies.getCurrent.useQuery();
  const { data: metrics } = trpc.metrics.getRecent.useQuery({ days: selectedPeriod });

  // Acoes disponiveis na pagina
  const contextualActions: ContextualAction[] = [
    {
      label: "Dashboard",
      description: "Voltar ao dashboard",
      href: "/dashboard",
      icon: <BarChart3 className="w-5 h-5" />,
      variant: "default",
    },
    {
      label: "Insights",
      description: "Ver recomendacoes de IA",
      href: "/insights",
      icon: <Lightbulb className="w-5 h-5" />,
    },
  ];

  const generateReport = trpc.reports.generateReport.useMutation({
    onSuccess: (data) => {
      setIsGenerating(false);
      // Download PDF
      if (data.format === "pdf" && company?.id) {
        const link = document.createElement("a");
        link.href = `/api/reports/download/${company.id}`;
        link.download = `relatorio-esg-${new Date().toISOString().split("T")[0]}.pdf`;
        link.setAttribute("target", "_blank");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    },
    onError: (error) => {
      setIsGenerating(false);
      console.error("Erro ao gerar relatório:", error);
    },
  });

  if (!user || !company) return null;

  const totalEnergy = metrics?.reduce((sum, m) => sum + (m.energyKwh || 0), 0) || 0;
  const totalWater = metrics?.reduce((sum, m) => sum + (m.waterLiters || 0), 0) || 0;
  const avgEnergy = totalEnergy / Math.max(metrics?.length || 1, 1);
  const avgWater = totalWater / Math.max(metrics?.length || 1, 1);

  // Calculate ESG Score (0-100)
  const esgScore = Math.min(100, Math.max(0, 100 - (avgEnergy / 100 + avgWater / 1000)));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: "Relatorios", href: "/reports" },
          ]}
        />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Relatórios ESG</h1>
          <p className="text-slate-600 mt-2">Gere relatórios de conformidade ESG para compartilhar com parceiros e investidores</p>
        </div>

        {/* Period Selector */}
        <div className="mb-8 flex gap-4">
          {[7, 30, 90, 365].map((period) => (
            <Button
              key={period}
              variant={selectedPeriod === period ? "default" : "outline"}
              onClick={() => setSelectedPeriod(period)}
            >
              {period === 7 ? "7 dias" : period === 30 ? "30 dias" : period === 90 ? "90 dias" : "1 ano"}
            </Button>
          ))}
        </div>

        {/* Report Summary */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Energia</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">{Math.round(totalEnergy)}</p>
              <p className="text-sm text-slate-600">kWh total</p>
              <p className="text-xs text-slate-500 mt-1">Média: {Math.round(avgEnergy)} kWh/dia</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Água</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-cyan-600">{Math.round(totalWater / 1000)}</p>
              <p className="text-sm text-slate-600">mil litros</p>
              <p className="text-xs text-slate-500 mt-1">Média: {Math.round(avgWater)} L/dia</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">ESG Score</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">{Math.round(esgScore)}</p>
              <p className="text-sm text-slate-600">de 100</p>
              <Badge className="mt-2 bg-green-100 text-green-800">Bom</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Período</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-slate-900">{selectedPeriod}</p>
              <p className="text-sm text-slate-600">dias</p>
              <p className="text-xs text-slate-500 mt-1">{metrics?.length || 0} registros</p>
            </CardContent>
          </Card>
        </div>

        {/* Report Templates */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {/* PDF Report */}
          <Card className="hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-red-500" />
                Relatório PDF
              </CardTitle>
              <CardDescription>Documento profissional para compartilhamento</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-slate-600">
                <p>✓ Gráficos de consumo</p>
                <p>✓ Análise de tendências</p>
                <p>✓ Recomendações ESG</p>
                <p>✓ Assinatura digital</p>
              </div>
              <Button
                onClick={() => {
                  setIsGenerating(true);
                  generateReport.mutate({ format: "pdf", days: selectedPeriod });
                }}
                disabled={isGenerating}
                className="w-full gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Gerar PDF
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Email Report */}
          <Card className="hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-blue-500" />
                Enviar por Email
              </CardTitle>
              <CardDescription>Compartilhe com stakeholders</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-slate-600">
                <p>✓ Relatório em anexo</p>
                <p>✓ Link para dashboard</p>
                <p>✓ Resumo executivo</p>
                <p>✓ Próximos passos</p>
              </div>
              <Button variant="outline" className="w-full gap-2">
                <Share2 className="w-4 h-4" />
                Enviar Email
              </Button>
            </CardContent>
          </Card>

          {/* Scheduled Reports */}
          <Card className="hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-500" />
                Relatórios Agendados
              </CardTitle>
              <CardDescription>Receba automaticamente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-slate-600">
                <p>✓ Mensal</p>
                <p>✓ Trimestral</p>
                <p>✓ Anual</p>
                <p>✓ Customizável</p>
              </div>
              <Button variant="outline" className="w-full gap-2">
                <Calendar className="w-4 h-4" />
                Configurar
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Reports */}
        <Card>
          <CardHeader>
            <CardTitle>Relatórios Recentes</CardTitle>
            <CardDescription>Seus últimos 5 relatórios gerados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="font-medium text-slate-900">Relatório ESG - {new Date(Date.now() - i * 86400000).toLocaleDateString("pt-BR")}</p>
                      <p className="text-sm text-slate-600">30 dias</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Download className="w-4 h-4" />
                    Baixar
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
