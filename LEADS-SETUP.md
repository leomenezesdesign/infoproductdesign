# Painel de leads (/leads) · configuração

Tudo roda no Apps Script da planilha "Leads · Detailing LP". A página `/leads` só lê dali.

## 1. Atualizar o Apps Script (obrigatório)
1. Planilha → Extensões → Apps Script. Apague o código e cole `apps-script/detailing-leads.gs` inteiro.
2. Engrenagem (Configurações do projeto) → Propriedades do script → adicione:
   - `DASH_KEY` = uma senha sua (é o que o painel pede na primeira vez).
   - `NOTIFY_EMAIL` = seu e-mail (opcional; sem isso vai para o dono do script).
3. Implantar → Gerenciar implantações → lápis → Versão: **Nova versão** → Implantar. A URL `/exec` não muda.
4. No editor, rode `testNotification` uma vez (autorize o Gmail quando pedir). Deve chegar um e-mail de teste.

## 2. Telegram (push instantâneo no celular, recomendado)
1. No Telegram, fale com `@BotFather` → `/newbot` → dê um nome → copie o token.
2. Propriedades do script → `TELEGRAM_BOT_TOKEN` = o token.
3. Abra o seu bot no Telegram e mande `/start`.
4. No editor do Apps Script, rode `telegramChatId` → o log mostra o seu chat id.
5. Propriedades do script → `TELEGRAM_CHAT_ID` = esse número. Rode `testNotification` de novo.

## 3. Métricas da Meta (aba Tráfego)
1. Meta Business Suite → Configurações → Usuários → Usuários do sistema → criar → gerar token
   com a permissão `ads_read` e acesso à conta de anúncios 289604998523411. Escolha "nunca expira".
2. Propriedades do script → `META_ACCESS_TOKEN` = o token. Nova versão da implantação.
A campanha lida é a `120253090717080551` (DET | Leads | US Cities). Para trocar, edite `META_CAMPAIGN_ID` no script.

## 4. No celular
1. Abra https://infoproductsdesigns.com/leads e cole a `DASH_KEY`.
2. iPhone: Safari → Compartilhar → Adicionar à Tela de Início. Android: Chrome → Instalar app.
3. Em Ajustes, ative "Avisar leads novos" (aviso local enquanto o app estiver aberto ou em segundo plano).
