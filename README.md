# CRM Automation System 🚀
## _The Last Markdown Editor, Ever_



[![Build Status](https://travis-ci.org/joemccann/dillinger.svg?branch=master)](https://travis-ci.org/joemccann/dillinger)

Este sistema de CRM foi desenvolvido para centralizar a gestão de clientes e potencializar a produtividade através de fluxos de trabalho inteligentes integrados ao n8n. A arquitetura foca em escalabilidade e baixa latência no processamento de eventos.

## 📋 Sumário

- Sobre o Projeto
- Arquitetura de Integração
- Tecnologias Utilizadas
- Configuração e Instalação
- Fluxos do n8n (Workflows)

## 🔍 Sobre o Projeto

O objetivo deste CRM não é apenas armazenar dados, mas agir sobre eles. Através de Webhooks e APIs REST, o sistema comunica-se com o n8n para automatizar tarefas repetitivas, como:

- Qualificação automática de leads.
- Sincronização de contatos com plataformas de E-mail Marketing.
- Notificações em tempo real (Slack/Discord/WhatsApp).
- Enriquecimento de dados via APIs externas.

## 🏗 Arquitetura de Integração

A comunicação segue o modelo de Event-Driven Architecture (Arquitetura Orientada a Eventos):

- Trigger (Gatilho): Uma ação no CRM (ex: novo card criado) dispara um Webhook.
- Middleware (n8n): O n8n recebe o JSON, processa a lógica de negócio e filtra os dados.
- Action (Ação): O n8n retorna uma atualização ao CRM ou interage com serviços de terceiros.

## 🛠 Tecnologias Utilizadas
- Backend: [Inserir Tecnologia, ex: Node.js / Python]
- Banco de Dados: [Inserir DB, ex: PostgreSQL / MongoDB]
- Automação: n8n
- Protocolos: REST API, Webhooks, JSON.


For production environments...

```sh
npm install --production
NODE_ENV=production node app
```

## 🚀 Configuração e Instalação
- Pré-requisitos
- Node.js v18+ (ou Docker)
- Instância do n8n ativa (Self-hosted ou Cloud)


## Passo a Passo
### 1. Clone o repositório:
```sh
git clone https://github.com/seu-usuario/seu-crm.git
cd seu-crm
```
### 2. Configuração das Variáveis de Ambiente:
Crie um arquivo .env na raiz do projeto:

```sh
PORT=3000
DATABASE_URL=sua_url_do_banco
N8N_WEBHOOK_URL=https://seu-n8n.com/webhook/id-da-automacao
API_KEY_CRM=seu_token_de_seguranca
```

### 3. Instalação:

```sh
npm install
npm run dev
```

# ⚙️ Fluxos do n8n (Workflows)
Para que o sistema funcione plenamente, você deve importar os templates de workflow localizados na pasta /n8n/workflows.

| Workflow | Gatilho | Ação |
| ------ | ------ | ------ |
| Lead Enrichment | Novo Lead | Consulta API (Clearbit/Lusha) e atualiza o CRM |
| Slack Alert | Negócio Fechado | Envia mensagem comemorativa no canal #vendas |
| Drip Campaign | Mudança de Status | Adiciona o contato à lista do Mailchimp/ActiveCampaign |

