/**
 * AsesFinIA -> Google Sheets contact capture.
 * Script Properties:
 *   SPREADSHEET_ID = ID of destination Google Sheet
 *   WEBHOOK_TOKEN = same random secret as Cloudflare GOOGLE_SHEETS_WEBHOOK_TOKEN
 * Deploy as Web App, execute as owner, access: Anyone.
 * Keep deployment URL and token in Cloudflare Worker settings, never in frontend.
 */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const props = PropertiesService.getScriptProperties();
    const expectedToken = props.getProperty("WEBHOOK_TOKEN");
    const spreadsheetId = props.getProperty("SPREADSHEET_ID");
    if (!expectedToken || !spreadsheetId || !body.token || body.token !== expectedToken) return output_({ error: "unauthorized" });
    const c = body.contact || {};
    const services = ["Acciones chilenas", "Acciones estadounidenses", "Criptomonedas", "Dólar", "Seguros", "Otro / orientación general"];
    const patrimony = ["Menos de $10 millones", "$10 a $30 millones", "$30 a $100 millones", "$100 a $300 millones", "Más de $300 millones", "No indicado"];
    const preferences = ["Correo electrónico", "Teléfono", "WhatsApp"];
    if (typeof c.name !== "string" || c.name.trim().length < 2 ||
        typeof c.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) ||
        !services.includes(c.service) || !patrimony.includes(c.patrimony) ||
        !preferences.includes(c.preferredContact) || c.consent !== true) return output_({ error: "invalid_payload" });
    if (c.preferredContact !== "Correo electrónico" && !(c.phone || "").trim()) return output_({ error: "phone_required" });
    const ss = SpreadsheetApp.openById(spreadsheetId);
    let sheet = ss.getSheetByName("Prospectos AsesFinIA");
    if (!sheet) {
      sheet = ss.insertSheet("Prospectos AsesFinIA");
      sheet.appendRow(["Fecha UTC", "Nombre", "Correo", "Teléfono", "Servicio de interés", "Patrimonio disponible (rango CLP)", "Preferencia de contacto", "Consentimiento", "Versión de consentimiento", "Origen"]);
      sheet.setFrozenRows(1);
    }
    const safe = value => {
      const s = String(value == null ? "" : value).replace(/[\r\n\t]/g, " ").trim();
      return /^[=+@]/.test(s) || /^-/.test(s) ? "'" + s : s;
    };
    sheet.appendRow([new Date(), safe(c.name), safe(c.email), safe(c.phone || ""), safe(c.service), safe(c.patrimony), safe(c.preferredContact), "Sí", safe(c.consentVersion || "2026-11-27-v1"), "AsesFinIA"]);
    return output_({ status: "ok" });
  } catch (err) {
    console.error(err);
    return output_({ error: "internal_error" });
  }
}
function output_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
