# Guia de Deploy - Ecolink Lite

## 🚀 Deployment no Manus

O Ecolink Lite está pronto para ser publicado na plataforma Manus. Siga os passos abaixo:

### 1. Preparação

```bash
# Verificar se tudo está funcionando
pnpm check
pnpm test

# Build final
pnpm build
```

### 2. Publicar no Manus

1. Abra a interface de gerenciamento do Manus
2. Clique no botão **"Publish"** no canto superior direito
3. Revise as mudanças
4. Confirme a publicação

### 3. Configuração Pós-Deploy

Após publicar, configure:

#### Variáveis de Ambiente
- `DATABASE_URL` - Conexão MySQL
- `VITE_APP_ID` - OAuth App ID
- `OPENAI_API_KEY` - Chave da OpenAI
- `SMTP_*` - Credenciais de email

#### Banco de Dados
1. Executar migrations:
   ```bash
   pnpm drizzle-kit migrate
   ```

2. Seed inicial (opcional):
   ```bash
   pnpm seed
   ```

## 🔧 Deployment Alternativo

### Deploy em Railway

```bash
# 1. Criar conta em Railway
# 2. Conectar repositório GitHub
# 3. Configurar variáveis de ambiente
# 4. Deploy automático

# Variáveis necessárias:
DATABASE_URL=mysql://...
VITE_APP_ID=...
OPENAI_API_KEY=...
```

### Deploy em Vercel (Frontend) + Railway (Backend)

```bash
# Frontend (Vercel)
pnpm build
# Deploy pasta dist/

# Backend (Railway)
# Deploy com NODE_ENV=production
```

### Deploy em Docker

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
```

```bash
# Build e push
docker build -t ecolink-lite .
docker push your-registry/ecolink-lite

# Deploy
docker run -e DATABASE_URL=... -e OPENAI_API_KEY=... ecolink-lite
```

## 📊 Monitoramento

### Logs
```bash
# Ver logs em tempo real
tail -f .manus-logs/devserver.log
tail -f .manus-logs/browserConsole.log
tail -f .manus-logs/networkRequests.log
```

### Health Check
```bash
curl https://your-domain.com/health
```

### Performance
- Usar Lighthouse para auditar
- Monitorar Core Web Vitals
- Analisar performance de API

## 🔒 Segurança

### Checklist de Segurança

- [ ] HTTPS habilitado
- [ ] CORS configurado corretamente
- [ ] Rate limiting ativo
- [ ] Validação de entrada em todas as rotas
- [ ] Secrets não commitados
- [ ] Backup automático do banco
- [ ] Logs de auditoria habilitados
- [ ] Certificado SSL válido

### Secrets Management

```bash
# Usar Manus Secrets
# Não commitar .env

# Variáveis críticas:
- DATABASE_URL
- OPENAI_API_KEY
- JWT_SECRET
- OAUTH_CLIENT_SECRET
```

## 📈 Escalabilidade

### Otimizações

1. **Cache**
   ```bash
   # Implementar Redis para cache
   npm install redis
   ```

2. **CDN**
   - Servir assets estáticos via CDN
   - Usar CloudFlare ou similar

3. **Database**
   - Índices em colunas frequentes
   - Replicação master-slave
   - Backup automático

4. **API**
   - Pagination em endpoints
   - Compression (gzip)
   - Rate limiting

## 🐛 Troubleshooting

### Erro: Database Connection Failed
```bash
# Verificar CONNECTION_URL
echo $DATABASE_URL

# Testar conexão
mysql -h host -u user -p database
```

### Erro: OAuth Callback Mismatch
```bash
# Verificar VITE_APP_ID e redirect URI
# Deve ser: https://your-domain.com/api/oauth/callback
```

### Erro: OpenAI API Key Invalid
```bash
# Verificar chave
echo $OPENAI_API_KEY | head -c 10

# Testar com curl
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

## 📋 Checklist de Deploy

- [ ] Código testado localmente
- [ ] Migrations aplicadas
- [ ] Variáveis de ambiente configuradas
- [ ] Secrets seguros
- [ ] Build sem erros
- [ ] Testes passando
- [ ] Performance aceitável
- [ ] Segurança validada
- [ ] Backup configurado
- [ ] Monitoramento ativo
- [ ] Documentação atualizada
- [ ] Suporte configurado

## 🔄 CI/CD

### GitHub Actions

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
          cache: 'pnpm'
      
      - run: pnpm install
      - run: pnpm test
      - run: pnpm build
      - run: pnpm deploy
```

## 📞 Suporte

- Docs: https://docs.ecolink.com
- Issues: GitHub Issues
- Email: support@ecolink.com

---

**Ecolink Lite** - Pronto para produção! 🚀
