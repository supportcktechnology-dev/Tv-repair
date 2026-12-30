// Use a separate Apps Script project bound to the private booking spreadsheet.
const columns = ['Received', 'Request ID', 'Name', 'Phone', 'Address', 'TV problem', 'Screen size', 'Brand'];
const tabName = 'CK Service Requests';

function setupBookings() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const tab = book.getSheetByName(tabName) || book.insertSheet(tabName);
  if (!tab.getLastRow()) {
    tab.appendRow(columns);
    tab.setFrozenRows(1);
    tab.getRange('A1:H1').setBackground('#194fe5').setFontColor('#ffffff').setFontWeight('bold');
    tab.getRange('B:H').setNumberFormat('@');
  }
  if (!hasHeaders_(tab)) throw new Error('Existing tab has different headers. Rename that tab and retry.');
  PropertiesService.getScriptProperties().setProperty('BOOKING_SHEET', book.getId());
}

function hasHeaders_(tab) {
  const row = tab.getRange(1, 1, 1, columns.length).getValues()[0];
  return columns.every((name, i) => name === row[i]);
}

function reply_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e.postData || e.postData.length > 12000) return reply_(false);
    const data = JSON.parse(e.postData.contents);
    const fields = ['name','contact','address','issue','size','brand'];
    const limits = [100,14,500,80,60,80];
    if (!/^CK-[A-F0-9]{16}$/.test(data.id) ||
        fields.some((key,i) => typeof data[key] !== 'string' || !data[key].trim() || data[key].length > limits[i]) ||
        !/^\+?[0-9]{10,13}$/.test(data.contact)) return reply_(false);

    const book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BOOKING_SHEET'));
    lock.waitLock(10000);
    const tab = book.getSheetByName(tabName);
    if (!tab || !hasHeaders_(tab)) return reply_(false);
    const rows = tab.getLastRow() - 1;
    if (rows && tab.getRange(2, 2, rows, 1).createTextFinder(data.id).matchEntireCell(true).findNext()) {
      return reply_(true);
    }
    // Write customer input as literal text even when it resembles a spreadsheet formula.
    const values = fields.map(key => {
      const value = data[key].trim();
      return /^[=+@-]/.test(value) ? "'" + value : value;
    });
    tab.appendRow([new Date(), data.id, ...values]);
    SpreadsheetApp.flush();
    return reply_(true);
  } catch (error) {
    return reply_(false);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
