# Painel de leads (/leads) · configuração

Tudo roda no Apps Script da planilha "Leads · Detailing LP". A página `/leads` só lê dali.

## 1. Atualizar o Apps Script (obrigatório)
1. Planilha → Extensões → Apps Script. Apague o código e cole `apps-script/detailing-leads.gs` inteiro.
2. Engrenagem (Configurações do projeto) → Propriedades do script → adicione:
   - `DASH_KEY` = uma senha sua (é o que o painel pede na primeira vez).
   - `NOTIFY_EMAIL` = seu e-mail (opcional; sem isso vai para o dono do script).
3. Implantar → Gerenciar implantações → lápis → Versão: **Nova versão** → Implantar. A URL `/exec` não muda.
4. No editor, rode `testNotification` uma vez (autorize o Gmail quando pedir). Deve chegar um e-mail de teste.

## 2a. Push no celular em 2 minutos (ntfy, grátis, sem conta)
1. Instale o app **ntfy** (App Store ou Google Play).
2. No app, toque em + e assine um tópico com um nome secreto e difícil de adivinhar, ex.: `leads-detailing-7x3k9q`.
3. Propriedades do script → `NTFY_TOPIC` = esse mesmo nome. Nova versão da implantação. Rode `testNotification`.
A notificação chega como push normal do sistema, mesmo com tudo fechado, e tocar nela abre o WhatsApp do lead.

## 2b. Aviso no WhatsApp (grátis, via CallMeBot)
1. Salve nos contatos do celular o número **+34 644 51 95 23** (CallMeBot).
2. Mande para ele, pelo WhatsApp, exatamente: `I allow callmebot to send me messages`
3. Em alguns segundos ele responde com a sua **apikey** (um número).
4. Propriedades do script → `CALLMEBOT_PHONE` = seu número com DDI, só dígitos (ex.: 5561999025095)
   e `CALLMEBOT_APIKEY` = a chave recebida.
5. Nova versão da implantação e rode `testNotification`. A mensagem chega no seu WhatsApp.
Observação: o CallMeBot é um serviço gratuito e não oficial. Funciona bem para avisos pessoais, mas pode
atrasar em horário de pico. O e-mail continua chegando sempre, como garantia.

### WhatsApp oficial (Cloud API) — já configurado na Meta
App "Leads Detailing" (2631200877360977), conta de teste 1154876680852639, número +1 555-635-7295.
Template `lead_detailing` (pt_BR, utilidade, 3 variáveis: nome, telefone, página).
Propriedades do script:
- `WA_TOKEN` = token permanente do usuário do sistema "Leads" (guarde no Apps Script, não no repositório)
- `WA_PHONE_ID` = `1423711884166672`
- `WA_TO` = `5561999025095`
- `WA_TEMPLATE` = `lead_detailing`
- `WA_TEMPLATE_LANG` = `pt_BR`
O número de teste envia só para números cadastrados no campo "Para" do app (até 5), sem custo.

### Telegram (opcional)
`@BotFather` → `/newbot` → token em `TELEGRAM_BOT_TOKEN`; mande `/start` ao bot; rode `telegramChatId` e
coloque o número em `TELEGRAM_CHAT_ID`.

## 3. Métricas da Meta (aba Tráfego)
Já configurado: uma tarefa agendada lê a campanha `120253090717080551` pelo conector da Meta a cada hora
e grava na aba "Meta" da planilha. O Apps Script entrega isso ao painel. Nada a fazer.
Se um dia quiser dados em tempo real, adicione `META_ACCESS_TOKEN` (token de usuário do sistema com `ads_read`)
nas Propriedades do script e o painel passa a consultar a Meta direto.

## 4. No celular
1. Abra https://infoproductsdesigns.com/leads e cole a `DASH_KEY`.
2. iPhone: Safari → Compartilhar → Adicionar à Tela de Início. Android: Chrome → Instalar app.
3. Em Ajustes, ative "Avisar leads novos" (aviso local enquanto o app estiver aberto ou em segundo plano).
