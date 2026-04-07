import DashboardNav from "@/components/DashboardNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Zap, Droplets, Trash2, Leaf, TrendingUp, AlertCircle, BarChart3, FileText, Lightbulb } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ContextualMenu, type ContextualAction } from "@/components/ContextualMenu";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444"];

export default function DashboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState(30);

  // Fetch company data
  const { data: company } = trpc.companies.getCurrent.useQuery();
  const { data: stats } = trpc.companies.getStats.useQuery();
  const { data: metrics } = trpc.metrics.getRecent.useQuery({ days: period });
  const { data: insights } = trpc.ai.getInsights.useQuery();

  if (!user) return null;

  // Ações disponíveis no dashboard
  const contextualActions: ContextualAction[] = [
    {
      label: "Inserir Dados",
      description: "Adicionar consumo manualmente ou via upload",
      href: "/data-entry",
      icon: <BarChart3 className="w-5 h-5" />,
      variant: "default",
    },
    {
      label: "Insights",
      description: "Ver recomendações de IA",
      href: "/insights",
      icon: <Lightbulb className="w-5 h-5" />,
    },
    {
      label: "Relatórios",
      description: "Gerar relatório ESG",
      href: "/reports",
      icon: <FileText className="w-5 h-5" />,
    },
  ];

  // Prepare chart data
  const chartData = (metrics as any)?.map((m: any) => ({
    date: new Date(m.date).toLocaleDateString("pt-BR"),
    energia: m.energyKwh || 0,
    agua: m.waterLiters || 0,
    residuos: m.wasteTons || 0,
  })) || [];

  // ESG Score breakdown
  const esgData = [
    { name: "Energia", value: company?.esgScore || 0 },
    { name: "Água", value: company?.esgScore || 0 },
    { name: "Resíduos", value: company?.esgScore || 0 },
    { name: "Carbono", value: company?.esgScore || 0 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <DashboardNav />
      <div className="lg:ml-64 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <Breadcrumb items={[]} />

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Dashboard ESG</h1>
          <p className="text-slate-600 mt-2">
            Bem-vindo, <span className="font-semibold">{company?.name || "Empresa"}</span>
          </p>
        </div>

        {/* Contextual Menu - Ações disponíveis */}
        <ContextualMenu
          title="Próximas Ações"
          description="Escolha o que fazer agora"
          actions={contextualActions}
        />
        <div className="mt-8" />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Zap className="w-4 h-4 text-green-500" />
                Energia
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats?.avgEnergy || 0}</div>
              <p className="text-xs text-slate-500 mt-1">kWh (média)</p>
              <div className="mt-3 flex items-center gap-1 text-xs">
                <TrendingUp className="w-3 h-3 text-red-500" />
                <span className="text-red-600">+12% vs mês anterior</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-blue-500" />
                Água
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats?.avgWater || 0}</div>
              <p className="text-xs text-slate-500 mt-1">litros (média)</p>
              <div className="mt-3 flex items-center gap-1 text-xs">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-green-600">-5% vs mês anterior</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-amber-500" />
                Resíduos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats?.avgWaste || 0}</div>
              <p className="text-xs text-slate-500 mt-1">toneladas (média)</p>
              <div className="mt-3 flex items-center gap-1 text-xs">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-green-600">-8% vs mês anterior</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-emerald-500" />
                ESG Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{company?.esgScore || 0}/100</div>
              <p className="text-xs text-slate-500 mt-1">Pontuação geral</p>
              <div className="mt-3 w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all"
                  style={{ width: `${(company?.esgScore || 0) / 100 * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="consumo" className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="consumo">Consumo</TabsTrigger>
            <TabsTrigger value="comparacao">Comparação</TabsTrigger>
            <TabsTrigger value="esg">ESG</TabsTrigger>
          </TabsList>

          <TabsContent value="consumo" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Consumo ao Longo do Tempo</CardTitle>
                <CardDescription>Últimos {period} dias</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <Button
                    variant={period === 7 ? "default" : "outline"}
                    onClick={() => setPeriod(7)}
                    size="sm"
                  >
                    7 dias
                  </Button>
                  <Button
                    variant={period === 30 ? "default" : "outline"}
                    onClick={() => setPeriod(30)}
                    size="sm"
                  >
                    30 dias
                  </Button>
                  <Button
                    variant={period === 90 ? "default" : "outline"}
                    onClick={() => setPeriod(90)}
                    size="sm"
                  >
                    90 dias
                  </Button>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="energia" stroke="#10b981" name="Energia (kWh)" />
                    <Line type="monotone" dataKey="agua" stroke="#3b82f6" name="Água (L)" />
                    <Line type="monotone" dataKey="residuos" stroke="#f59e0b" name="Resíduos (t)" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comparacao" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Comparação Mensal</CardTitle>
                <CardDescription>Consumo por tipo de utilidade</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="energia" fill="#10b981" name="Energia (kWh)" />
                    <Bar dataKey="agua" fill="#3b82f6" name="Água (L)" />
                    <Bar dataKey="residuos" fill="#f59e0b" name="Resíduos (t)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="esg" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição ESG</CardTitle>
                <CardDescription>Pontuação por categoria</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={esgData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {esgData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Insights */}
        {insights && insights.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Insights de IA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {insights.slice(0, 3).map((insight) => (
                  <div key={insight.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <h4 className="font-semibold text-sm text-slate-900">{insight.title}</h4>
                    <p className="text-sm text-slate-600 mt-1">{insight.description}</p>
                    {insight.potentialSavings && (
                      <p className="text-xs text-green-600 mt-2">
                        💰 Economia potencial: R$ {insight.potentialSavings}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      </div>
    </div>
  );
}
