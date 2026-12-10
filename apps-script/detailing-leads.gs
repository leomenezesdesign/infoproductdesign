/**
 * Detailing leads · Apps Script backend
 *
 * 1. Receives leads from /detailing and /detailing-content and appends them to the sheet.
 * 2. Notifies you on every lead: Telegram (instant push on the phone) and e-mail.
 * 3. Serves the /leads dashboard: lead list (JSON) and Meta Ads metrics (proxied with a cache).
 *
 * SETUP (one time)
 *  1. Sheet → Extensions → Apps Script. Replace the whole code with this file.
 *  2. Project Settings (gear icon) → Script Properties → add:
 *       DASH_KEY            a password of your choice; the dashboard asks for it once
 *       NOTIFY_EMAIL        where lead e-mails go (defaults to the script owner)
 *       NTFY_TOPIC          a secret topic name for the ntfy app (free push, easiest)
 *       CALLMEBOT_PHONE     your WhatsApp number with country code (e.g. 5561999025095) — free WhatsApp push
 *       CALLMEBOT_APIKEY    the key CallMeBot sends you on WhatsApp (see LEADS-SETUP.md)
 *       TELEGRAM_BOT_TOKEN  from @BotFather (optional alternative)
 *       TELEGRAM_CHAT_ID    run telegramChatId() below after sending /start to your bot
 *       META_ACCESS_TOKEN   optional. Without it the traffic tab reads the "Meta" tab, which a
 *                           scheduled task fills every hour from the Meta Ads connector.
 *  3. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy.
 *     The /exec URL stays the same.
 */

var SHEET_ID = '1DbDHb9InRjdbyomDKQfIWu3X72_pWUvbwWRIpRwq1sk';
var TAB_NAME = 'Leads · Detailing LP';

var META_AD_ACCOUNT = '289604998523411';
var META_CAMPAIGN_ID = '120253090717080551';
var META_API = 'https://graph.facebook.com/v21.0/';

function props() { return PropertiesService.getScriptProperties(); }
function prop(k, d) { var v = props().getProperty(k); return (v === null || v === '') ? (d || '') : v; }

/* ---------- 1. Lead intake ---------- */

function doPost(e) {
  try {
    var data = {};
    if (e && e.postData && e.postData.contents) {
      try { data = JSON.parse(e.postData.contents); } catch (err) { data = e.parameter || {}; }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(TAB_NAME) || ss.getSheets()[0];
    var now = new Date();

    sheet.appendRow([
      now,
      data.name || '',
      data.email || '',
      '', // phone is written below as plain text, so "+1 ..." is not read as a formula
      data.shop || '',
      data.source || '',
      data.utm_source || '',
      data.utm_medium || '',
      data.utm_campaign || '',
      data.utm_content || '',
      data.utm_term || ''
    ]);
    var phone = String(data.phone || '').replace(/^'/, '');
    sheet.getRange(sheet.getLastRow(), 4).setNumberFormat('@').setValue(phone);

    notifyLead({ name: data.name || '', email: data.email || '', phone: phone, shop: data.shop || '', source: data.source || '', utm_source: data.utm_source || '', utm_campaign: data.utm_campaign || '', utm_content: data.utm_content || '', when: now });

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

/* ---------- 2. Notifications ---------- */

function notifyLead(l) {
  var page = l.source || '/detailing';
  var lines = [
    '🚗 New lead · ' + page,
    '',
    '👤 ' + l.name,
    '📞 ' + l.phone,
    '✉️ ' + l.email,
    l.shop ? '🏪 ' + l.shop : null,
    l.utm_source ? '📣 ' + [l.utm_source, l.utm_campaign, l.utm_content].filter(String).join(' · ') : null,
    '',
    'WhatsApp: https://wa.me/' + l.phone.replace(/\D/g, '')
  ].filter(function (x) { return x !== null; });
  var text = lines.join('\n');

  // Telegram (instant push)
  var tok = prop('TELEGRAM_BOT_TOKEN'), chat = prop('TELEGRAM_CHAT_ID');
  if (tok && chat) {
    try {
      UrlFetchApp.fetch('https://api.telegram.org/bot' + tok + '/sendMessage', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        payload: JSON.stringify({ chat_id: chat, text: text, disable_web_page_preview: true })
      });
    } catch (e) {}
  }

  // Push via ntfy (free app, no account; subscribe to the topic in NTFY_TOPIC)
  var ntfy = prop('NTFY_TOPIC');
  if (ntfy) {
    try {
      UrlFetchApp.fetch('https://ntfy.sh/' + encodeURIComponent(ntfy), {
        method: 'post', muteHttpExceptions: true, payload: text,
        headers: { Title: 'New lead: ' + (l.name || '-'), Priority: 'high', Tags: 'car', Click: 'https://wa.me/' + l.phone.replace(/\D/g, '') }
      });
    } catch (e) {}
  }

  // WhatsApp via CallMeBot (free; see LEADS-SETUP.md)
  var cmPhone = prop('CALLMEBOT_PHONE'), cmKey = prop('CALLMEBOT_APIKEY');
  if (cmPhone && cmKey) {
    try {
      UrlFetchApp.fetch('https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(cmPhone.replace(/\D/g, '')) + '&apikey=' + encodeURIComponent(cmKey) + '&text=' + encodeURIComponent(text), { muteHttpExceptions: true });
    } catch (e) {}
  }

  // WhatsApp via Cloud API (official; needs an approved template named in WA_TEMPLATE)
  var waTok = prop('WA_TOKEN'), waId = prop('WA_PHONE_ID'), waTo = prop('WA_TO'), waTpl = prop('WA_TEMPLATE');
  if (waTok && waId && waTo && waTpl) {
    try {
      UrlFetchApp.fetch('https://graph.facebook.com/v21.0/' + waId + '/messages', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { Authorization: 'Bearer ' + waTok },
        payload: JSON.stringify({ messaging_product: 'whatsapp', to: waTo.replace(/\D/g, ''), type: 'template',
          template: { name: waTpl, language: { code: prop('WA_TEMPLATE_LANG', 'pt_BR') },
            components: [{ type: 'body', parameters: [{ type: 'text', text: l.name || '-' }, { type: 'text', text: l.phone || '-' }, { type: 'text', text: page }] }] } })
      });
    } catch (e) {}
  }

  // E-mail
  try {
    var to = prop('NOTIFY_EMAIL') || Session.getEffectiveUser().getEmail();
    if (to) MailApp.sendEmail({ to: to, subject: '🚗 New lead: ' + l.name + ' (' + page + ')', body: text + '\n\nSheet: https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit' });
  } catch (e) {}
}

/** Run this once from the editor after sending /start to your bot: it logs your chat id. */
function telegramChatId() {
  var tok = prop('TELEGRAM_BOT_TOKEN');
  if (!tok) throw new Error('Set TELEGRAM_BOT_TOKEN in Script Properties first.');
  var r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + tok + '/getUpdates').getContentText());
  var ids = {};
  (r.result || []).forEach(function (u) { var m = u.message || u.channel_post; if (m && m.chat) ids[m.chat.id] = (m.chat.first_name || m.chat.title || ''); });
  Logger.log(Object.keys(ids).length ? ids : 'No messages yet. Open your bot in Telegram, send /start, then run this again.');
  return ids;
}

/** Sends a test notification through every configured channel. */
function testNotification() {
  notifyLead({ name: 'Test Lead', email: 'test@example.com', phone: '+1 555 123 4567', shop: 'Test Detailing', source: '/detailing', utm_source: 'meta', utm_campaign: 'test', utm_content: '', when: new Date() });
}

/* ---------- 3. Dashboard API ---------- */

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!p.action) return ContentService.createTextOutput('Detailing leads endpoint is live.');
  if (!prop('DASH_KEY') || p.key !== prop('DASH_KEY')) return json({ ok: false, error: 'unauthorized' });

  try {
    if (p.action === 'leads') return json({ ok: true, leads: readLeads(parseInt(p.limit || '500', 10)) });
    if (p.action === 'meta') return json({ ok: true, meta: metaInsights(p.range || 'last_7d', p.force === '1') });
    if (p.action === 'ping') return json({ ok: true, time: new Date() });
    return json({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function readLeads(limit) {
  var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB_NAME);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var first = Math.max(2, last - limit + 1);
  var rows = sheet.getRange(first, 1, last - first + 1, 13).getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    if (!r[1] && !r[2]) continue;
    out.push({
      row: first + i,
      at: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      name: String(r[1] || ''), email: String(r[2] || ''), phone: String(r[3] || '').replace(/^'/, ''),
      shop: String(r[4] || ''), source: String(r[5] || ''),
      utm_source: String(r[6] || ''), utm_medium: String(r[7] || ''), utm_campaign: String(r[8] || ''), utm_content: String(r[9] || ''), utm_term: String(r[10] || ''),
      status: String(r[11] || ''), notes: String(r[12] || '')
    });
  }
  return out;
}

/** Meta Ads insights for the detailing campaign, cached for 10 minutes. */
function metaInsights(range, force) {
  var token = prop('META_ACCESS_TOKEN');
  if (!token) return metaFromSheet(range);
  var cache = CacheService.getScriptCache();
  var ck = 'meta_' + range;
  if (!force) { var hit = cache.get(ck); if (hit) return JSON.parse(hit); }

  var fields = 'spend,impressions,reach,clicks,ctr,cpc,cpm,actions,cost_per_action_type,frequency';
  var base = META_API + META_CAMPAIGN_ID + '/insights?access_token=' + encodeURIComponent(token) + '&date_preset=' + encodeURIComponent(range) + '&fields=' + fields;

  var total = fetchJson(base);
  var byAdset = fetchJson(base + '&level=adset&limit=50');
  var daily = fetchJson(base + '&time_increment=1&limit=100');
  var status = fetchJson(META_API + META_CAMPAIGN_ID + '?access_token=' + encodeURIComponent(token) + '&fields=name,status,effective_status,daily_budget,objective');

  var out = {
    configured: true, range: range, fetched_at: new Date().toISOString(),
    campaign: status && status.error ? { error: status.error.message } : status,
    total: (total.data && total.data[0]) ? shape(total.data[0]) : (total.error ? { error: total.error.message } : null),
    adsets: (byAdset.data || []).map(function (d) { var s = shape(d); s.name = d.adset_name; s.id = d.adset_id; return s; }),
    daily: (daily.data || []).map(function (d) { var s = shape(d); s.date = d.date_start; return s; })
  };
  cache.put(ck, JSON.stringify(out), 600);
  return out;
}

/**
 * Without a Meta token, the "Meta" tab is filled every hour by a scheduled task
 * (Claude + Meta Ads connector). B1 = timestamp, B2 = JSON with the metrics per range.
 */
function metaFromSheet(range) {
  try {
    var sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Meta');
    if (!sh) return { configured: false };
    var raw = sh.getRange('B2').getValue();
    if (!raw) return { configured: false };
    var all = JSON.parse(raw);
    var r = (all.ranges && all.ranges[range]) || {};
    return { configured: true, range: range, fetched_at: all.fetched_at || sh.getRange('B1').getValue(), campaign: all.campaign || null,
             total: r.total || null, adsets: r.adsets || [], daily: r.daily || [], via: 'sheet' };
  } catch (e) { return { configured: true, total: { error: 'Meta tab: ' + e } }; }
}

function shape(d) {
  function act(type) { var a = (d.actions || []).filter(function (x) { return x.action_type === type; })[0]; return a ? Number(a.value) : 0; }
  function cost(type) { var a = (d.cost_per_action_type || []).filter(function (x) { return x.action_type === type; })[0]; return a ? Number(a.value) : null; }
  var leads = act('lead') || act('offsite_conversion.fb_pixel_lead');
  return {
    spend: Number(d.spend || 0), impressions: Number(d.impressions || 0), reach: Number(d.reach || 0), clicks: Number(d.clicks || 0),
    ctr: Number(d.ctr || 0), cpc: Number(d.cpc || 0), cpm: Number(d.cpm || 0), frequency: Number(d.frequency || 0),
    link_clicks: act('link_click'), lpv: act('landing_page_view'), leads: leads,
    cpl: cost('lead') || cost('offsite_conversion.fb_pixel_lead') || (leads ? Number(d.spend || 0) / leads : null)
  };
}

function fetchJson(url) {
  try { return JSON.parse(UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getContentText()); }
  catch (e) { return { error: { message: String(e) } }; }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
