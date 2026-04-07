# Ecolink Lite - MVP SaaS de Gestão ESG

Uma plataforma SaaS completa e funcional para pequenas e médias empresas (PMEs) monitorarem consumo de utilidades (energia, água, resíduos) e gerarem insights ESG automáticos com inteligência artificial.

## 🎯 Visão Geral

**Ecolink Lite** resolve o problema da "gestão cega" de utilidades em PMEs, oferecendo:

- ✅ **Dashboard Inteligente** - Monitoramento em tempo real de consumo
- ✅ **Entrada de Dados Flexível** - Manual, upload de planilhas ou OCR de faturas
- ✅ **IA Contextual** - Insights personalizados por segmento de empresa
- ✅ **Relatórios ESG** - Geração automática de documentos de conformidade
- ✅ **Alertas Automáticos** - Notificações quando consumo ultrapassa limites

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React 19)                   │
│  Landing → Signup → Dashboard → Data Entry → Insights   │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│              Backend (tRPC + Express)                    │
│  ├─ Companies Router (CRUD)                             │
│  ├─ Metrics Router (consumo)                            │
│  ├─ Uploads Router (Excel/OCR)                          │
│  ├─ AI Router (insights)                                │
│  └─ Reports Router (PDF)                                │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│            Database (MySQL + Drizzle ORM)               │
│  ├─ users                                               │
│  ├─ companies                                           │
│  ├─ consumptionMetrics                                  │
│  ├─ aiInsights                                          │
│  ├─ esgReports                                          │
│  └─ consumptionAlerts                                   │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Funcionalidades Principais

### 1. **Landing Page**
- Hero section com proposta de valor
- Seção de funcionalidades
- Benefícios para PMEs
- Pricing (planos)
- CTA para cadastro

### 2. **Autenticação**
- OAuth com Manus
- Sessão segura com JWT
- Proteção de rotas

### 3. **Dashboard ESG**
- Cards de métricas (Energia, Água, Resíduos, ESG Score)
- Gráficos de série temporal (Recharts)
- Comparação com período anterior
- Indicadores de anomalia
- Filtros por período (7, 30, 90, 365 dias)

### 4. **Entrada de Dados**
- **Manual**: Formulário simples para inserção diária
- **Upload**: Importação de Excel/CSV com parser inteligente
- **OCR**: Fotografe faturas e extraia dados automaticamente

### 5. **Insights com IA**
- Recomendações contextualizadas por segmento
- Identificação de oportunidades de economia
- Detecção de anomalias
- Priorização por impacto

### 6. **Relatórios ESG**
- Geração em PDF com gráficos
- Conformidade para investidores
- Download e compartilhamento
- Agendamento automático

### 7. **Alertas**
- Notificações por email
- Limites customizáveis
- Agendamento com cron jobs

## 📊 Stack Tecnológico

### Frontend
- **React 19** - UI framework
- **Tailwind CSS 4** - Styling
- **Recharts** - Gráficos
- **tRPC** - Type-safe API client
- **Wouter** - Roteamento leve

### Backend
- **Express 4** - Web server
- **tRPC 11** - RPC framework
- **Drizzle ORM** - Database layer
- **OpenAI API** - IA contextual
- **pdf-lib** - Geração de PDF
- **node-cron** - Agendamento
- **nodemailer** - Email

### Database
- **MySQL** - Persistência
- **Drizzle Kit** - Migrations

## 🗄️ Schema do Banco de Dados

```sql
-- Usuários (OAuth)
users (id, openId, email, name, role, createdAt, updatedAt)

-- Empresas
companies (id, userId, name, segment, numberOfEmployees, esgScore, createdAt)

-- Métricas de Consumo
consumptionMetrics (id, companyId, date, energyKwh, waterLiters, wasteTons, carbonTons)

-- Insights de IA
aiInsights (id, companyId, title, description, insightType, priority, potentialSavings)

-- Relatórios ESG
esgReports (id, companyId, format, generatedAt, url)

-- Alertas
consumptionAlerts (id, companyId, type, threshold, message, createdAt)

-- Uploads
dataUploads (id, companyId, fileName, fileType, recordsProcessed, uploadedAt)

-- Extrações OCR
ocrExtractions (id, companyId, billType, extractedData, confidence, uploadedAt)
```

## 🔐 Segurança

- ✅ Autenticação OAuth com Manus
- ✅ Autorização baseada em usuário (isolamento de dados)
- ✅ Validação em camadas (frontend + backend)
- ✅ Criptografia de dados sensíveis
- ✅ Rate limiting
- ✅ CORS configurado

## 📈 Rotas da API

### Autenticação
- `GET /api/trpc/auth.me` - Usuário atual
- `POST /api/trpc/auth.logout` - Logout

### Empresas
- `POST /api/trpc/companies.create` - Criar empresa
- `GET /api/trpc/companies.getCurrent` - Empresa atual
- `PUT /api/trpc/companies.update` - Atualizar empresa

### Métricas
- `POST /api/trpc/metrics.add` - Adicionar métrica
- `GET /api/trpc/metrics.getRecent` - Últimas métricas
- `GET /api/trpc/metrics.getByPeriod` - Métricas por período

### IA
- `POST /api/trpc/ai.chat` - Chat com IA
- `GET /api/trpc/ai.getInsights` - Insights gerados
- `POST /api/trpc/ai.generateInsights` - Gerar novos insights

### Relatórios
- `POST /api/trpc/reports.generateReport` - Gerar relatório
- `POST /api/trpc/reports.sendAlert` - Enviar alerta
- `GET /api/reports/download/:companyId` - Download PDF

### Uploads
- `POST /api/trpc/uploads.uploadFile` - Upload Excel/CSV
- `POST /api/trpc/uploads.uploadOcr` - Upload OCR

## 🛠️ Instalação e Execução

### Pré-requisitos
- Node.js 22+
- pnpm 10+
- MySQL 8+

### Setup

```bash
# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp .env.example .env

# Executar migrations
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Iniciar servidor de desenvolvimento
pnpm dev
```

### Build para Produção

```bash
pnpm build
pnpm start
```

## 🧪 Testes

```bash
# Executar testes unitários
pnpm test

# Executar testes com watch
pnpm test:watch

# Cobertura de testes
pnpm test:coverage
```

## 📝 Variáveis de Ambiente

```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/ecolink

# OAuth
VITE_APP_ID=your_app_id
VITE_OAUTH_PORTAL_URL=https://manus.im
OAUTH_SERVER_URL=https://api.manus.im

# IA
OPENAI_API_KEY=sk-...

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Storage
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=ecolink-reports
```

## 📊 Segmentos Suportados

- 🛍️ **Varejo** - Lojas, supermercados
- 🍽️ **Restaurante** - Bares, cafés, restaurantes
- 🏥 **Saúde** - Clínicas, consultórios
- 🏢 **Escritório** - Coworkings, escritórios
- 🏭 **Manufatura** - Pequenas fábricas
- 🏨 **Hospedagem** - Hotéis, pousadas

## 🎨 Design

- **Cores**: Verde (sustentabilidade) + Azul (tecnologia)
- **Tipografia**: Segoe UI, Helvetica
- **Responsividade**: Mobile-first
- **Componentes**: shadcn/ui + Tailwind CSS

## 📈 Roadmap

- [ ] Integração com IoT (smart meters)
- [ ] Análise preditiva (ML)
- [ ] Marketplace de soluções ESG
- [ ] Certificações automáticas
- [ ] API pública para parceiros
- [ ] Mobile app (iOS/Android)

## 🤝 Contribuindo

Este é um MVP SaaS pronto para produção. Para contribuições:

1. Fork o repositório
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

MIT License - veja LICENSE.md para detalhes

## 📞 Suporte

- Email: support@ecolink.com
- Docs: https://docs.ecolink.com
- Issues: GitHub Issues

---

**Ecolink Lite** - Tornando a sustentabilidade acessível para PMEs 🌱
