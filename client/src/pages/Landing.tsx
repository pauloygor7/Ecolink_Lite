import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, BarChart3, Leaf, Zap, TrendingDown, Users, Award } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf className="w-8 h-8 text-accent" />
            <span className="text-2xl font-bold text-foreground">Ecolink</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition">
              Funcionalidades
            </a>
            <a href="#benefits" className="text-muted-foreground hover:text-foreground transition">
              Benefícios
            </a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition">
              Preços
            </a>
          </nav>
          <Button asChild>
            <a href={getLoginUrl()}>Começar Grátis</a>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-secondary/10 px-4 py-2 rounded-full mb-6">
            <Zap className="w-4 h-4 text-secondary" />
            <span className="text-sm font-medium text-secondary">Sustentabilidade Inteligente</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Monitore seu ESG com <span className="text-accent">Inteligência Artificial</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Ecolink ajuda pequenas empresas a monitorar consumo de energia e água, 
            gerar insights ESG automáticos e tomar decisões mais sustentáveis.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>
                Começar Agora <ArrowRight className="ml-2 w-4 h-4" />
              </a>
            </Button>
            <Button size="lg" variant="outline">
              Ver Demo
            </Button>
          </div>

          {/* Hero Image Placeholder */}
          <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl aspect-video flex items-center justify-center border border-border">
            <div className="text-center">
              <BarChart3 className="w-16 h-16 text-primary/40 mx-auto mb-4" />
              <p className="text-muted-foreground">Dashboard ESG em tempo real</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Funcionalidades Principais</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tudo que você precisa para gerenciar sustentabilidade em um único lugar
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: BarChart3,
                title: "Dashboard em Tempo Real",
                description: "Visualize métricas de energia, água e ESG em um dashboard intuitivo"
              },
              {
                icon: Zap,
                title: "IA Integrada",
                description: "Assistente inteligente que fornece recomendações personalizadas de sustentabilidade"
              },
              {
                icon: TrendingDown,
                title: "Análise de Consumo",
                description: "Gráficos interativos para entender padrões e identificar oportunidades de economia"
              },
              {
                icon: Leaf,
                title: "Score ESG Automático",
                description: "Cálculo automático do seu score ESG baseado em dados reais de consumo"
              },
              {
                icon: Award,
                title: "Relatórios Personalizados",
                description: "Gere relatórios profissionais com insights e recomendações para compartilhar"
              },
              {
                icon: Users,
                title: "Gestão de Equipe",
                description: "Convide membros da equipe e acompanhe progresso colaborativamente"
              }
            ].map((feature, idx) => (
              <Card key={idx} className="p-6 hover:shadow-lg transition">
                <feature.icon className="w-12 h-12 text-accent mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Por que escolher Ecolink?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Benefícios comprovados para empresas que buscam sustentabilidade
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            {[
              {
                title: "Redução de Custos",
                description: "Identifique e elimine desperdícios de energia e água, reduzindo custos operacionais em até 30%"
              },
              {
                title: "Conformidade ESG",
                description: "Atenda requisitos ESG de investidores e clientes com dados estruturados e relatórios profissionais"
              },
              {
                title: "Decisões Baseadas em Dados",
                description: "Tome decisões informadas com análises detalhadas e recomendações da IA"
              },
              {
                title: "Impacto Ambiental",
                description: "Acompanhe seu impacto ambiental real e comunique seus avanços em sustentabilidade"
              }
            ].map((benefit, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-white">
                    <ArrowRight className="h-6 w-6" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Planos Simples e Transparentes</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Escolha o plano que melhor se adequa ao seu negócio
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: "Starter",
                price: "R$ 99",
                period: "/mês",
                description: "Para empresas começando sua jornada ESG",
                features: [
                  "Dashboard básico",
                  "Até 5 usuários",
                  "Histórico de 3 meses",
                  "Chat com IA (50 mensagens/mês)",
                  "Suporte por email"
                ],
                highlighted: false
              },
              {
                name: "Professional",
                price: "R$ 299",
                period: "/mês",
                description: "Para empresas em crescimento",
                features: [
                  "Dashboard completo",
                  "Até 20 usuários",
                  "Histórico de 12 meses",
                  "Chat com IA ilimitado",
                  "Relatórios personalizados",
                  "Alertas por email",
                  "Suporte prioritário"
                ],
                highlighted: true
              },
              {
                name: "Enterprise",
                price: "Personalizado",
                period: "",
                description: "Para grandes operações",
                features: [
                  "Tudo do Professional",
                  "Usuários ilimitados",
                  "Integrações customizadas",
                  "API de dados",
                  "Suporte 24/7",
                  "Consultoria ESG"
                ],
                highlighted: false
              }
            ].map((plan, idx) => (
              <Card key={idx} className={`p-8 flex flex-col ${plan.highlighted ? 'ring-2 ring-primary shadow-lg' : ''}`}>
                {plan.highlighted && (
                  <div className="bg-primary text-white px-3 py-1 rounded-full text-sm font-semibold w-fit mb-4">
                    Mais Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold text-foreground mb-2">{plan.name}</h3>
                <p className="text-muted-foreground mb-4">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <Button 
                  asChild 
                  className="mb-6 w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                >
                  <a href={getLoginUrl()}>Começar</a>
                </Button>
                <ul className="space-y-3 flex-1">
                  {plan.features.map((feature, fidx) => (
                    <li key={fidx} className="flex items-center gap-3 text-muted-foreground">
                      <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-accent" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary to-secondary py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Pronto para transformar sua sustentabilidade?</h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Comece gratuitamente hoje e veja como Ecolink pode ajudar seu negócio
          </p>
          <Button size="lg" variant="secondary" asChild>
            <a href={getLoginUrl()}>Começar Agora</a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Leaf className="w-6 h-6" />
                <span className="text-xl font-bold">Ecolink</span>
              </div>
              <p className="text-white/60">IA para sustentabilidade empresarial</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Produto</h4>
              <ul className="space-y-2 text-white/60">
                <li><a href="#features" className="hover:text-white transition">Funcionalidades</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Preços</a></li>
                <li><a href="#" className="hover:text-white transition">Documentação</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Empresa</h4>
              <ul className="space-y-2 text-white/60">
                <li><a href="#" className="hover:text-white transition">Sobre</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Contato</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-white/60">
                <li><a href="#" className="hover:text-white transition">Privacidade</a></li>
                <li><a href="#" className="hover:text-white transition">Termos</a></li>
                <li><a href="#" className="hover:text-white transition">Cookies</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center text-white/60">
            <p>&copy; 2026 Ecolink. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
