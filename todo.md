# Ecolink Lite - MVP SaaS Funcional

## 🎯 Objetivo
Construir um MVP SaaS 100% funcional com todas as funcionalidades realmente implementadas.

## Fase 1: Schema do Banco de Dados

### Tabelas Principais
- [x] users (já existe)
- [x] companies (já existe)
- [x] consumptionMetrics (já existe)
- [x] dataUploads - Para rastrear uploads de planilhas
- [x] ocrExtractions - Para armazenar dados extraídos por OCR
- [x] companySegments - Para categorizar empresas (varejo, restaurante, etc)
- [x] aiInsights - Para armazenar insights gerados pela IA
- [x] esgReports - Para armazenar relatórios gerados
- [x] consumptionTargets - Metas de consumo por empresa
- [x] alerts - Alertas automáticos quando consumo ultrapassa limites

### Migrations
- [x] Gerar migrations para novas tabelas
- [x] Executar migrations no banco

## Fase 2: Backend Completo

### CRUD Operations
- [x] Endpoints para gerenciar empresas (create, read, update, delete)
- [x] Endpoints para métricas de consumo
- [x] Endpoints para uploads de arquivo
- [x] Endpoints para OCR de faturas
- [x] Endpoints para metas de consumo

### Validações
- [x] Validar dados de entrada (tipos, ranges, formatos)
- [x] Validar permissões (usuário só acessa sua empresa)
- [x] Validar integridade de dados

### Processamento
- [x] Parser de Excel/CSV para importar métricas
- [x] Integração com OCR (Tesseract ou similar)
- [x] Cálculo de KPIs automático
- [x] Detecção de anomalias em consumo

### Testes
- [ ] Testes unitários para validações
- [ ] Testes de integração para CRUD
- [ ] Testes de processamento de arquivo

## Fase 3: Dashboard Inteligente

### Componentes
- [x] Card de resumo (energia, água, resíduos, ESG score)
- [x] Gráficos de série temporal (últimos 30 dias)
- [x] Comparação com mês anterior (% de variação)
- [x] Indicadores de anomalia (consumo anormal)
- [x] Metas vs Realizado

### Interatividade
- [x] Filtros por período (7, 30, 90, 365 dias)
- [x] Seleção de métrica (energia, água, resíduos)
- [ ] Zoom em gráficos
- [ ] Export de dados

### Performance
- [ ] Cache de dados (Redis ou similar)
- [ ] Lazy loading de gráficos
- [ ] Otimização de queries

## Fase 4: Sistema de Inserção de Dados

### Entrada Manual
- [ ] Formulário para inserir consumo diário
- [ ] Validação de valores
- [ ] Confirmação e histórico

### Upload de Planilhas
- [ ] Drag & drop para upload
- [ ] Preview dos dados antes de importar
- [ ] Mapeamento de colunas
- [ ] Validação em lote
- [ ] Relatório de erros

### OCR de Faturas
- [ ] Upload de foto/PDF da fatura
- [ ] Extração automática de valores
- [ ] Reconhecimento de data e período
- [ ] Confirmação manual dos valores extraídos
- [ ] Armazenamento de imagem original

## Fase 5: IA Contextual

### Segmentação
- [ ] Classificação de empresa por segmento (varejo, restaurante, clínica, etc)
- [ ] Dados de benchmark por segmento
- [ ] Metas recomendadas por segmento

### Insights
- [ ] Análise de tendências de consumo
- [ ] Identificação de oportunidades de economia
- [ ] Recomendações personalizadas
- [ ] Alertas de anomalia

### Integração
- [ ] Chat com IA para perguntas sobre dados
- [ ] Sugestões automáticas no dashboard
- [ ] Relatórios com insights contextualizados

## Fase 6: Relatórios ESG

### Geração Automática
- [ ] Template de relatório profissional
- [ ] Cálculo de score ESG
- [ ] Conformidade com padrões (GRI, SASB, etc)
- [ ] Recomendações de ações

### Formatos
- [ ] PDF para download
- [ ] Compartilhamento por email
- [ ] Versão web visualizável

### Histórico
- [ ] Armazenar relatórios gerados
- [ ] Comparação entre períodos
- [ ] Rastreamento de progresso

## Fase 7: Testes E2E

### Cenários
- [ ] Login e acesso ao dashboard
- [ ] Inserir dados manualmente
- [ ] Upload de planilha
- [ ] OCR de fatura
- [ ] Visualizar gráficos
- [ ] Gerar relatório
- [ ] Chat com IA
- [ ] Logout

### Automação
- [ ] Configurar Playwright/Cypress
- [ ] Criar testes para cada cenário
- [ ] Executar testes automaticamente

## Fase 8: Deploy e Entrega

### Documentação
- [ ] README com instruções
- [ ] Guia de uso do sistema
- [ ] Exemplos de API
- [ ] Dados de teste

### Checklist Final
- [ ] Todas as funcionalidades testadas
- [ ] Performance otimizada
- [ ] Segurança validada
- [ ] Pronto para produção

---

## Status Geral
- **Fase 1**: Em andamento
- **Fase 2**: Não iniciada
- **Fase 3**: Não iniciada
- **Fase 4**: Não iniciada
- **Fase 5**: Não iniciada
- **Fase 6**: Não iniciada
- **Fase 7**: Não iniciada
- **Fase 8**: Não iniciada


## Fase 9:## HATEOAS - Navegação Hipermídia

### Backend
- [x] Criar tipo HateoasLink para links de navegação
- [ ] Adicionar links em resposta de getCurrent (companies)
- [ ] Adicionar links em resposta de getMetrics
- [ ] Adicionar links em resposta de getInsights
- [ ] Adicionar links em resposta de getReports
- [x] Documentar padrão HATEOAS

### Frontend
- [x] Criar componente Breadcrumb com links
- [x] Criar componente ContextualMenu com ações
- [x] Adicionar links relacionados em cada página
- [ ] Implementar navegação por links HATEOAS
- [ ] Testes de navegação HATEOAS

### Páginas com HATEOAS
- [ ] Landing.tsx - Links para Signup e Dashboard
- [ ] Signup.tsx - Links para Dashboard e voltar
- [x] Dashboard.tsx - Links para DataEntry, Insights, Reports
- [ ] DataEntry.tsx - Links para Dashboard e Insights
- [ ] Insights.tsx - Links para Dashboard e Reports
- [ ] Reports.tsx - Links para Dashboard e Insights