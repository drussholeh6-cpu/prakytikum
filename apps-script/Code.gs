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
  'Program Studi',
  'Semester',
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
    const columnCount = Math.max(sheet.getLastColumn(), HEADERS.length);
    const currentHeaders = sheet.getRange(1, 1, 1, columnCount).getValues()[0];
    const isOldSheet =
      currentHeaders[0] === 'Timestamp' &&
      currentHeaders[1] === 'Nama Lengkap' &&
      (PREVIOUS_MINUTE_HEADERS.includes(currentHeaders[2]) ||
        (currentHeaders[2] === 'Total Waktu Ziyadah (Menit/Minggu) [X]' &&
          currentHeaders[3] === 'Total Halaman Lancar (Halaman/Minggu) [Y]'));

    if (isOldSheet && columnCount === 4) {
      sheet.insertColumnsAfter(2, 2);
      if (sheet.getLastRow() > 1) {
        sheet.getRange(2, 3, sheet.getLastRow() - 1, 2).clearContent();
      }
    }

    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#D1FAE5');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, HEADERS.length);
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
    const prodi = String(body.prodi || '').trim();
    const semester = String(body.semester || '').trim();
    const menitPerHari = Number(String(body.menit).replace(',', '.'));
    const halaman = Number(String(body.halaman).replace(',', '.'));

    // Validasi sisi server
    if (!nama) throw new Error('Nama kosong');
    if (!prodi) throw new Error('Program studi kosong');
    if (!/^(?:[1-9]|1[0-4])$/.test(semester)) throw new Error('Semester tidak valid');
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
      .getRange(row, 1, 1, 6)
      .setValues([[new Date(), nama, prodi, Number(semester), totalMenitPerMinggu, halaman]]);
    sheet.getRange(row, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
    sheet.getRange(row, 4).setNumberFormat('0');
    sheet.getRange(row, 5).setNumberFormat('0');
    sheet.getRange(row, 6).setNumberFormat('0.0#');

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
