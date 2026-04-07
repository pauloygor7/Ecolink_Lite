import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Leaf, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Signup() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    employees: "",
  });
  const [error, setError] = useState("");

  // Query para obter empresa atual
  const getCurrent = trpc.companies.getCurrent.useQuery(undefined, {
    enabled: !!user, // Só executa se user existe
  });

  // Mutation para criar empresa
  const createCompanyMutation = trpc.companies.create.useMutation({
    onSuccess: () => {
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      setError(error.message || "Erro ao criar empresa");
    },
  });

  // Se usuário não está autenticado, redireciona para login
  useEffect(() => {
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  // Se usuário já tem empresa, redireciona para dashboard
  useEffect(() => {
    if (getCurrent.data) {
      setLocation("/dashboard");
    }
  }, [getCurrent.data, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.company) {
      setError("Nome e empresa são obrigatórios");
      return;
    }

    if (!user?.id) {
      setError("Usuário não autenticado");
      return;
    }

    createCompanyMutation.mutate({
      name: formData.company,
      sector: "varejo",
      employees: parseInt(formData.employees) || 1,
    });
  };

  // Se está carregando dados, mostra loading
  if (getCurrent.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <div className="p-8">
            <div className="text-center mb-6">
              <Leaf className="w-12 h-12 text-accent mx-auto mb-2" />
              <h1 className="text-2xl font-bold text-foreground">Carregando...</h1>
            </div>
            <div className="flex justify-center">
              <Loader2 className="w-6 h-6 text-accent animate-spin" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Leaf className="w-8 h-8 text-accent" />
              <span className="text-2xl font-bold text-foreground">Ecolink</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Comece sua jornada ESG</h1>
            <p className="text-muted-foreground">Preencha seus dados para criar sua conta</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-2 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <Label htmlFor="name" className="text-sm font-medium">
                Seu Nome
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="João Silva"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1"
                disabled={createCompanyMutation.isPending}
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-medium">
                E-mail
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1"
                disabled={createCompanyMutation.isPending}
              />
            </div>

            <div>
              <Label htmlFor="company" className="text-sm font-medium">
                Empresa
              </Label>
              <Input
                id="company"
                type="text"
                placeholder="Minha Empresa Ltda"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="mt-1"
                disabled={createCompanyMutation.isPending}
              />
            </div>

            <div>
              <Label htmlFor="employees" className="text-sm font-medium">
                Número de Funcionários
              </Label>
              <Input
                id="employees"
                type="number"
                placeholder="50"
                value={formData.employees}
                onChange={(e) => setFormData({ ...formData, employees: e.target.value })}
                className="mt-1"
                disabled={createCompanyMutation.isPending}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full mt-6"
              disabled={createCompanyMutation.isPending}
            >
              {createCompanyMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Criando conta...
                </>
              ) : (
                "Criar Conta"
              )}
            </Button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>
              Ao se cadastrar, você concorda com nossos{" "}
              <a href="#" className="text-accent hover:underline">
                Termos de Serviço
              </a>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
