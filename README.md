# CRM Profissional com Node.js, EJS e PostgreSQL

Este projeto implementa um CRM completo com autenticação, gestão de leads, importação de CSV, integração com n8n e envio de mensagens via WAHA.

## 🚀 Tecnologias utilizadas
- Backend: Node.js + Express
- Renderização: EJS
- Layout: Bootstrap 5
- Banco de dados: PostgreSQL
- Autenticação: express-session + bcrypt
- Importação CSV: csv-parser
- Integrações: n8n e WAHA

## ✅ Recursos implementados
- Login e cadastro de usuários com senhas criptografadas
- Painel com cards de métricas e tabela de leads
- Dark Mode / Light Mode com seletor no topo
- Cadastro manual de leads com agendamento
- Importação de leads via CSV
- Envio de WhatsApp por lead via WAHA
- Webhook para n8n em criação/atualização de lead
- Endereço de API protegido por token para relatórios
- Atualização da tabela a cada 30 segundos via polling

## ⚙️ Configuração
1. Crie o arquivo `.env` na raiz do projeto com base em `.env.example`.
2. Preencha as variáveis:

```env
PORT=3000
DATABASE_URL=postgres://usuario:senha@localhost:5432/crm_db
SESSION_SECRET=sua_chave_secreta
API_KEY_CRM=seu_token_api_seguro
N8N_WEBHOOK_URL=https://seu-n8n.com/webhook/seu-webhook-id
WAHA_API_URL=https://api.waha.io/send
WAHA_TOKEN=seu_token_waha
```

3. Instale as dependências:

```sh
npm install
```

4. Inicie o servidor:

```sh
npm run dev
```

O app será executado em `http://localhost:3000`.

## 📁 Endpoints principais
- `/login` — Tela de login
- `/register` — Cadastro de usuário
- `/leads` — Painel de leads e métricas
- `/leads/new` — Cadastro de lead manual
- `/leads/import` — Importação de CSV
- `/api/reports?api_key=TOKEN` — Relatório protegido para n8n
- `/api/leads/updates` — Atualização em tempo real para polling

## 🧠 Integrações
- Sempre que um lead é criado ou o status muda, uma requisição POST é disparada para `N8N_WEBHOOK_URL`
- O botão de cada lead chama a API do WAHA para enviar mensagem de WhatsApp

## 🔧 Observações
- O banco de dados é inicializado automaticamente na primeira vez que o app é executado.
- O diretório `tmp/` é usado para uploads CSV e está ignorado pelo Git.

