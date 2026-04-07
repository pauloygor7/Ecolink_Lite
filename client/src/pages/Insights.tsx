import { Breadcrumb } from "@/components/Breadcrumb";
import { ContextualMenu, type ContextualAction } from "@/components/ContextualMenu";
import { BarChart3, FileText } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Lightbulb, TrendingDown, AlertTriangle, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function Insights() {
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);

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
      label: "Relatorios",
      description: "Gerar relatorio ESG",
      href: "/reports",
      icon: <FileText className="w-5 h-5" />,
    },
  ];

  const { data: insights, isLoading, refetch } = trpc.ai.getInsights.useQuery();
  const utils = trpc.useUtils();
  const generateInsights = trpc.ai.generateInsights.useMutation({
    onSuccess: (data) => {
      setIsGenerating(false);
      // Recarregar insights após gerar
      utils.ai.getInsights.invalidate();
      refetch();
    },
    onError: (error) => {
      setIsGenerating(false);
      console.error("Erro ao gerar insights:", error);
    },
  });

  if (!user) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case "recommendation":
        return <Lightbulb className="w-5 h-5 text-blue-500" />;
      case "opportunity":
        return <Star className="w-5 h-5 text-yellow-500" />;
      case "anomaly":
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case "trend":
        return <TrendingDown className="w-5 h-5 text-green-500" />;
      default:
        return <Lightbulb className="w-5 h-5" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: "Insights", href: "/insights" },
          ]}
        />

        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Insights ESG</h1>
            <p className="text-slate-600 mt-2">Recomendações inteligentes baseadas em seus dados de consumo</p>
          </div>
          <Button
            onClick={() => {
              setIsGenerating(true);
              generateInsights.mutate();
            }}
            disabled={isGenerating || generateInsights.isPending}
            className="gap-2"
          >
            {isGenerating || generateInsights.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Lightbulb className="w-4 h-4" />
                Gerar Insights
              </>
            )}
          </Button>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          </div>
        ) : insights && insights.length > 0 ? (
          <div className="grid gap-6">
            {insights.map((insight: any) => (
              <Card key={insight.id} className="hover:shadow-lg transition">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    {getIcon(insight.insightType)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-slate-900">{insight.title}</h3>
                        <Badge className={getPriorityColor(insight.priority)}>
                          {insight.priority === "critical"
                            ? "Crítico"
                            : insight.priority === "high"
                              ? "Alto"
                              : insight.priority === "medium"
                                ? "Médio"
                                : "Baixo"}
                        </Badge>
                      </div>
                      <p className="text-slate-600 mb-3">{insight.description}</p>

                      {insight.potentialSavings > 0 && (
                        <div className="inline-block bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                          <p className="text-sm font-medium text-green-900">
                            💰 Economia potencial: R$ {insight.potentialSavings.toLocaleString("pt-BR")}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <Lightbulb className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-600">Nenhum insight gerado ainda</p>
              <p className="text-sm text-slate-500 mt-2">Clique em "Gerar Insights" para começar a receber recomendações</p>
            </CardContent>
          </Card>
        )}

        {/* Info Cards */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recomendações</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">
                {insights?.filter((i: any) => i.insightType === "recommendation").length || 0}
              </p>
              <p className="text-sm text-slate-600">ações sugeridas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Oportunidades</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-yellow-600">
                {insights?.filter((i: any) => i.insightType === "opportunity").length || 0}
              </p>
              <p className="text-sm text-slate-600">de economia</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Economia Potencial</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">
                R$ {(insights?.reduce((sum: number, i: any) => sum + (i.potentialSavings || 0), 0) || 0).toLocaleString("pt-BR")}
              </p>
              <p className="text-sm text-slate-600">por mês</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
