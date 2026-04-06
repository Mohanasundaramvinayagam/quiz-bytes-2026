// ═══════════════════════════════════════════
//  Quiz Bytes 2026 — Google Apps Script Backend
//  File: gas/Code.gs
//
//  SETUP INSTRUCTIONS:
//  1. Go to https://script.google.com
//  2. Create a new project → paste this entire file
//  3. Deploy → New Deployment → Web App
//  4. Execute as: Me  |  Who can access: Anyone
//  5. Copy the Web App URL → Admin Dashboard → Google Sheets Setup → Save
// ═══════════════════════════════════════════

const SHEET_NAME = 'Results';

// Column layout:
// A: Name | B: Register No | C: Score | D: Time Taken (s) | E: Quiz ID | F: Quiz Name | G: Timestamp

function _getOrCreateSheet() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  let   sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    const headers = ['Name', 'Register No', 'Score', 'Time Taken (s)', 'Quiz ID', 'Quiz Name', 'Timestamp'];
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1a1a2e');
    headerRange.setFontColor('#00d4ff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * POST — Submit a student result
 * Body JSON: { name, regNo, score, timeTaken, quizId, quizName }
 */
function doPost(e) {
  try {
    const data  = JSON.parse(e.postData.contents);
    const sheet = _getOrCreateSheet();

    sheet.appendRow([
      data.name     || '',
      data.regNo    || '',
      Number(data.score)     || 0,
      Number(data.timeTaken) || 0,
      Number(data.quizId)    || 0,
      data.quizName || '',
      new Date().toISOString(),
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * GET — Fetch results
 * Query params:
 *   ?quizId=1  → returns only results for that quiz
 *   (no param) → returns all results
 */
function doGet(e) {
  try {
    const sheet = _getOrCreateSheet();
    const data  = sheet.getDataRange().getValues();

    if (data.length <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const filterQuizId = e.parameter && e.parameter.quizId
      ? Number(e.parameter.quizId)
      : null;

    let results = data.slice(1).map(function (row) {
      return {
        name:      String(row[0] || ''),
        regNo:     String(row[1] || ''),
        score:     Number(row[2]) || 0,
        timeTaken: Number(row[3]) || 0,
        quizId:    Number(row[4]) || 0,
        quizName:  String(row[5] || ''),
        timestamp: String(row[6] || ''),
      };
    });

    if (filterQuizId !== null) {
      results = results.filter(function (r) { return r.quizId === filterQuizId; });
    }

    return ContentService
      .createTextOutput(JSON.stringify(results))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
