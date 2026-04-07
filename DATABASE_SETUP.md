# 🗄️ Configuração de Banco de Dados - Ecolink Lite

## Visão Geral

O Ecolink Lite usa **MySQL/TiDB** como banco de dados. Você pode executar o banco de dados de três formas:

1. **Manus Gerenciado** (padrão) - Banco gerenciado pelo Manus
2. **Docker Local** - Banco MySQL em container Docker
3. **Servidor Externo** - MySQL em servidor remoto (AWS RDS, Digital Ocean, etc.)

---

## Opção 1: Manus Gerenciado (Recomendado para Desenvolvimento)

### Características
- ✅ Gerenciado automaticamente pelo Manus
- ✅ Backups automáticos
- ✅ Acesso via Management UI
- ✅ Sem configuração necessária
- ✅ Ideal para prototipagem

### Como Usar
A configuração padrão já está pronta. Basta usar a variável de ambiente `DATABASE_URL` fornecida pelo Manus.

```bash
# A variável DATABASE_URL já é injetada automaticamente
echo $DATABASE_URL
```

---

## Opção 2: Docker Local (Recomendado para Desenvolvimento Offline)

### Pré-requisitos
- Docker instalado
- Docker Compose (opcional)

### Passo 1: Criar Container MySQL

```bash
docker run --name ecolink-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=ecolink \
  -e MYSQL_USER=ecolink \
  -e MYSQL_PASSWORD=ecolink123 \
  -p 3306:3306 \
  -d mysql:8.0
```

### Passo 2: Configurar Variável de Ambiente

```bash
# Linux/Mac
export DATABASE_URL="mysql://ecolink:ecolink123@localhost:3306/ecolink"

# Windows (PowerShell)
$env:DATABASE_URL = "mysql://ecolink:ecolink123@localhost:3306/ecolink"
```

### Passo 3: Executar Migrações

```bash
# Gerar migrações
pnpm drizzle-kit generate

# Executar migrações
pnpm run db:migrate
```

### Docker Compose (Alternativa)

Crie um arquivo `docker-compose.yml`:

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: ecolink-mysql
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: ecolink
      MYSQL_USER: ecolink
      MYSQL_PASSWORD: ecolink123
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 20s
      retries: 10

volumes:
  mysql_data:
```

Depois execute:

```bash
docker-compose up -d
```

---

## Opção 3: Servidor Externo (Recomendado para Produção)

### Provedores Recomendados

#### AWS RDS
1. Acesse [AWS RDS Console](https://console.aws.amazon.com/rds/)
2. Crie uma instância MySQL 8.0
3. Configure security groups para permitir conexão
4. Copie o endpoint

#### Digital Ocean
1. Acesse [Digital Ocean](https://www.digitalocean.com/)
2. Crie um Managed Database (MySQL)
3. Configure firewall rules
4. Copie a connection string

#### PlanetScale (MySQL Serverless)
1. Acesse [PlanetScale](https://planetscale.com/)
2. Crie um novo database
3. Copie a connection string

### Configurar Variável de Ambiente

```bash
# Exemplo AWS RDS
export DATABASE_URL="mysql://admin:password@ecolink-db.c9akciq32.us-east-1.rds.amazonaws.com:3306/ecolink"

# Exemplo Digital Ocean
export DATABASE_URL="mysql://doadmin:password@db-mysql-nyc3-12345.ondigitalocean.com:25060/ecolink?ssl=true"

# Exemplo PlanetScale
export DATABASE_URL="mysql://user:password@aws.connect.psdb.cloud/ecolink?sslaccept=strict"
```

### Executar Migrações

```bash
pnpm drizzle-kit generate
pnpm run db:migrate
```

---

## Comparação de Opções

| Aspecto | Manus | Docker Local | Servidor Externo |
|---------|-------|--------------|------------------|
| **Setup** | Automático | 5 minutos | 10-15 minutos |
| **Custo** | Incluído | Grátis | $5-50/mês |
| **Performance** | Otimizada | Boa | Excelente |
| **Backups** | Automáticos | Manual | Automáticos |
| **Escalabilidade** | Gerenciada | Limitada | Ilimitada |
| **Ideal para** | Dev/Prototipagem | Dev Local | Produção |
| **Acesso UI** | Sim | Não | Não |

---

## Migrações de Banco de Dados

### Gerar Migrações

Após modificar o schema em `drizzle/schema.ts`:

```bash
pnpm drizzle-kit generate
```

Isso cria arquivos SQL em `drizzle/migrations/`.

### Executar Migrações

```bash
# Usando o script do projeto
pnpm run db:migrate

# Ou manualmente com Drizzle
pnpm drizzle-kit migrate
```

### Verificar Status

```bash
pnpm drizzle-kit introspect
```

---

## Conexão e Testes

### Testar Conexão

```bash
# Verificar se a variável está configurada
echo $DATABASE_URL

# Testar conexão com MySQL CLI
mysql -h localhost -u ecolink -p ecolink123 -D ecolink
```

### Verificar Dados

```bash
# Dentro do MySQL CLI
SHOW TABLES;
SELECT * FROM companies;
SELECT * FROM consumption_metrics;
SELECT * FROM ai_insights;
```

---

## Troubleshooting

### Erro: "Connection refused"
- Verifique se o MySQL está rodando
- Confirme o host, porta e credenciais
- Teste com: `mysql -h <host> -u <user> -p`

### Erro: "Database does not exist"
- Execute as migrações: `pnpm run db:migrate`
- Verifique se o banco foi criado

### Erro: "Access denied"
- Verifique as credenciais na `DATABASE_URL`
- Confirme permissões do usuário

### Performance Lenta
- Para Docker: aumente recursos de memória
- Para RDS: upgrade a instância
- Verifique índices no banco de dados

---

## Backup e Restore

### Docker Local

```bash
# Backup
docker exec ecolink-mysql mysqldump -u ecolink -pecolink123 ecolink > backup.sql

# Restore
docker exec -i ecolink-mysql mysql -u ecolink -pecolink123 ecolink < backup.sql
```

### Servidor Externo
Consulte a documentação do provedor (AWS RDS, Digital Ocean, etc.)

---

## Variáveis de Ambiente Necessárias

```bash
# Obrigatória
DATABASE_URL=mysql://user:password@host:port/database

# Opcional (para Manus)
JWT_SECRET=seu-secret-aqui
VITE_APP_ID=seu-app-id
OAUTH_SERVER_URL=https://api.manus.im
```

---

## Próximos Passos

1. Escolha a opção que melhor se adequa ao seu caso de uso
2. Configure a variável `DATABASE_URL`
3. Execute as migrações
4. Inicie o servidor: `pnpm dev`
5. Verifique a conexão nos logs

---

**Última atualização:** 07 de Abril de 2026
