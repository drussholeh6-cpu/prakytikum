/**
 * Backend Praktikum Statistika - Uji Korelasi
 * Menerima POST dari React, menyimpan ke Google Sheets.
 *
 * Pasang script ini dari: Google Sheets > Extensions (Ekstensi) > Apps Script
 */

const SHEET_NAME = 'Data'; // nama tab; dibuat otomatis jika belum ada
const HEADERS = [
  'Timestamp',
  'Nama Lengkap',
  'Total Waktu Ziyadah (Menit/Minggu) [X]',
  'Total Halaman Lancar (Halaman/Minggu) [Y]',
];
const PREVIOUS_MINUTE_HEADERS = [
  'Total Waktu Ziyadah (Menit) [X]',
  'Rata-rata Waktu Ziyadah (Menit/Hari) [X]',
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    setHeaders_(sheet);
  } else {
    const currentHeaders = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    const isKnownSheet =
      currentHeaders[0] === HEADERS[0] &&
      currentHeaders[1] === HEADERS[1] &&
      (PREVIOUS_MINUTE_HEADERS.includes(currentHeaders[2]) ||
        currentHeaders[2] === HEADERS[2]);

    if (isKnownSheet) {
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    }
  }
  return sheet;
}

function setHeaders_(sheet) {
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet
    .getRange(1, 1, 1, HEADERS.length)
    .setFontWeight('bold')
    .setBackground('#D1FAE5');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, HEADERS.length);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000); // cegah tabrakan jika banyak yang submit bersamaan

    // React mengirim JSON sebagai text/plain agar tidak memicu preflight CORS
    const body = JSON.parse(e.postData.contents);

    const nama = String(body.nama || '').trim();
    const menitPerHari = Number(String(body.menit).replace(',', '.'));
    const halaman = Number(String(body.halaman).replace(',', '.'));

    // Validasi sisi server
    if (!nama) throw new Error('Nama kosong');
    if (!isFinite(menitPerHari) || menitPerHari < 0 || menitPerHari > 1440) {
      throw new Error('Menit per hari tidak valid');
    }
    if (!isFinite(halaman) || halaman < 0 || halaman > 604) {
      throw new Error('Halaman tidak valid');
    }

    const sheet = getSheet_();
    const row = sheet.getLastRow() + 1;
    const totalMenitPerMinggu = menitPerHari * 7;

    // Keep the historical weekly-total column consistent with new daily inputs.
    sheet
      .getRange(row, 1, 1, 4)
      .setValues([[new Date(), nama, totalMenitPerMinggu, halaman]]);
    sheet.getRange(row, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
    sheet.getRange(row, 3).setNumberFormat('0');
    sheet.getRange(row, 4).setNumberFormat('0.0#');

    return json_({ status: 'success' });
  } catch (err) {
    return json_({ status: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Untuk mengecek apakah deployment aktif (buka URL /exec di browser)
function doGet() {
  return json_({ status: 'ok', message: 'Web App aktif' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
