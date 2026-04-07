import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Upload, FileUp, Camera, CheckCircle, AlertCircle, BarChart3, Lightbulb, FileText } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ContextualMenu, type ContextualAction } from "@/components/ContextualMenu";

export default function DataEntry() {
  const { user } = useAuth();

  // Ações disponíveis na página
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

  if (!user) return null;
  const [manualData, setManualData] = useState({
    date: new Date().toISOString().split("T")[0],
    energyKwh: "",
    waterLiters: "",
    wasteTons: "",
    carbonTons: "",
  });

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [ocrImage, setOcrImage] = useState<File | null>(null);
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });

  const addMetric = trpc.metrics.add.useMutation({
    onSuccess: () => {
      setStatus({ type: "success", message: "Métrica adicionada com sucesso!" });
      setManualData({
        date: new Date().toISOString().split("T")[0],
        energyKwh: "",
        waterLiters: "",
        wasteTons: "",
        carbonTons: "",
      });
    },
    onError: (error) => {
      setStatus({ type: "error", message: error.message || "Erro ao adicionar métrica" });
    },
  });

  const uploadData = trpc.uploads.uploadFile.useMutation({
    onSuccess: (data) => {
      setStatus({
        type: "success",
        message: `${data.recordsProcessed} registros importados com sucesso!`,
      });
      setUploadFile(null);
    },
    onError: (error) => {
      setStatus({ type: "error", message: error.message || "Erro ao processar arquivo" });
    },
  });

  const uploadOcr = trpc.uploads.uploadOcr.useMutation({
    onSuccess: () => {
      setStatus({ type: "success", message: "Imagem enviada para OCR com sucesso!" });
      setOcrImage(null);
    },
    onError: (error) => {
      setStatus({ type: "error", message: error.message || "Erro ao processar OCR" });
    },
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: "Entrada de Dados", href: "/data-entry" },
          ]}
        />

        {/* Contextual Menu */}
        <ContextualMenu
          title="Proximos Passos"
          description="Escolha uma acao para continuar"
          actions={contextualActions}
        />
        <div className="my-8" />
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Entrada de Dados</h1>
          <p className="text-slate-600 mt-2">Adicione dados de consumo de forma manual, por upload ou OCR</p>
        </div>

        {/* Status Message */}
        {status.type && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              status.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <Tabs defaultValue="manual" className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="manual">Entrada Manual</TabsTrigger>
            <TabsTrigger value="upload">Upload de Arquivo</TabsTrigger>
            <TabsTrigger value="ocr">OCR de Fatura</TabsTrigger>
          </TabsList>

          {/* Manual Entry */}
          <TabsContent value="manual" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Adicionar Métrica Manualmente</CardTitle>
                <CardDescription>Insira os valores de consumo do dia</CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addMetric.mutate({
                      date: new Date(manualData.date).toISOString(),
                      energyKwh: parseInt(manualData.energyKwh) || 0,
                      waterLiters: parseInt(manualData.waterLiters) || 0,
                      wasteTons: parseInt(manualData.wasteTons) || 0,
                      carbonTons: parseInt(manualData.carbonTons) || 0,
                    });
                  }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="date">Data</Label>
                      <Input
                        id="date"
                        type="date"
                        value={manualData.date}
                        onChange={(e) => setManualData({ ...manualData, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="energy">Energia (kWh)</Label>
                      <Input
                        id="energy"
                        type="number"
                        placeholder="0"
                        value={manualData.energyKwh}
                        onChange={(e) => setManualData({ ...manualData, energyKwh: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="water">Água (litros)</Label>
                      <Input
                        id="water"
                        type="number"
                        placeholder="0"
                        value={manualData.waterLiters}
                        onChange={(e) => setManualData({ ...manualData, waterLiters: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="waste">Resíduos (toneladas)</Label>
                      <Input
                        id="waste"
                        type="number"
                        placeholder="0"
                        value={manualData.wasteTons}
                        onChange={(e) => setManualData({ ...manualData, wasteTons: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="carbon">Carbono (toneladas CO2)</Label>
                      <Input
                        id="carbon"
                        type="number"
                        placeholder="0"
                        value={manualData.carbonTons}
                        onChange={(e) => setManualData({ ...manualData, carbonTons: e.target.value })}
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={addMetric.isPending}>
                    {addMetric.isPending ? "Adicionando..." : "Adicionar Métrica"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* File Upload */}
          <TabsContent value="upload" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload de Planilha</CardTitle>
                <CardDescription>Importe dados de um arquivo Excel ou CSV</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-slate-400 transition">
                    <Upload className="w-12 h-12 mx-auto text-slate-400 mb-3" />
                    <p className="text-sm text-slate-600 mb-2">Arraste um arquivo aqui ou clique para selecionar</p>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload">
                      <Button type="button" variant="outline" asChild>
                        <span>Selecionar Arquivo</span>
                      </Button>
                    </label>
                  </div>

                  {uploadFile && (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm font-medium text-blue-900">Arquivo selecionado: {uploadFile.name}</p>
                      <p className="text-xs text-blue-700 mt-1">Tamanho: {(uploadFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  )}

                  <Button
                    onClick={() => {
                      if (uploadFile) {
                        uploadFile.arrayBuffer().then((buffer) => {
                          uploadData.mutate({
                            fileName: uploadFile.name,
                            fileType: uploadFile.name.endsWith(".csv") ? "csv" : "excel",
                            fileBuffer: new Uint8Array(buffer) as any,
                          });
                        });
                      }
                    }}
                    className="w-full"
                    disabled={!uploadFile || uploadData.isPending}
                  >
                    {uploadData.isPending ? "Processando..." : "Processar Arquivo"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* OCR */}
          <TabsContent value="ocr" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>OCR de Fatura</CardTitle>
                <CardDescription>Fotografe ou envie uma imagem de sua fatura de utilidade</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-slate-400 transition">
                    <Camera className="w-12 h-12 mx-auto text-slate-400 mb-3" />
                    <p className="text-sm text-slate-600 mb-2">Envie uma foto ou imagem da fatura</p>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setOcrImage(e.target.files?.[0] || null)}
                      className="hidden"
                      id="ocr-upload"
                    />
                    <label htmlFor="ocr-upload">
                      <Button type="button" variant="outline" asChild>
                        <span>Selecionar Imagem</span>
                      </Button>
                    </label>
                  </div>

                  {ocrImage && (
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm font-medium text-green-900">Imagem selecionada: {ocrImage.name}</p>
                      <p className="text-xs text-green-700 mt-1">Tamanho: {(ocrImage.size / 1024).toFixed(2)} KB</p>
                    </div>
                  )}

                  <Button
                    onClick={() => {
                      if (ocrImage) {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                          uploadOcr.mutate({
                            imageUrl: e.target?.result as string,
                            billType: "energia", // Would be detected automatically
                          });
                        };
                        reader.readAsDataURL(ocrImage);
                      }
                    }}
                    className="w-full"
                    disabled={!ocrImage || uploadOcr.isPending}
                  >
                    {uploadOcr.isPending ? "Processando..." : "Processar com OCR"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dicas para Melhor Resultado</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 space-y-2">
            <p>📊 <strong>Planilhas:</strong> Use Excel ou CSV com colunas: Data, Energia (kWh), Água (L), Resíduos (t)</p>
            <p>📸 <strong>OCR:</strong> Fotografe a fatura com boa iluminação e certifique-se que os números sejam legíveis</p>
            <p>✏️ <strong>Manual:</strong> Ideal para dados pontuais ou correções rápidas</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
