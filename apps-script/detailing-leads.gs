/**
 * Receives leads from /detailing and appends them to the "Leads · Detailing LP" sheet.
 *
 * Setup (one time, ~2 minutes):
 *  1. Open the sheet: https://docs.google.com/spreadsheets/d/1DbDHb9InRjdbyomDKQfIWu3X72_pWUvbwWRIpRwq1sk/edit
 *  2. Extensions → Apps Script. Delete the sample code and paste this whole file.
 *  3. Deploy → New deployment → type "Web app".
 *     Execute as: Me. Who has access: Anyone. Click Deploy and authorize.
 *  4. Copy the Web app URL (ends in /exec) and paste it into LEAD_ENDPOINT in detailing.html.
 */

var SHEET_ID = '1DbDHb9InRjdbyomDKQfIWu3X72_pWUvbwWRIpRwq1sk';
var TAB_NAME = 'Leads · Detailing LP';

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

    sheet.appendRow([
      new Date(),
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
    sheet.getRange(sheet.getLastRow(), 4).setNumberFormat('@').setValue(String(data.phone || ''));

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Lets you open the /exec URL in a browser to confirm the deployment is live.
function doGet() {
  return ContentService.createTextOutput('Detailing leads endpoint is live.');
}
