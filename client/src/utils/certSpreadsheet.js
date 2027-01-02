import * as XLSX from 'xlsx';

function looksLikeCertIdValue(val) {
  const s = String(val || '').trim();
  if (!s || /\s/.test(s)) return false;
  if (/^CL-\d{4}-/i.test(s)) return true;
  // Uppercase alphanumeric code with at least one dash and one digit (e.g. CERT-2026-01)
  return /^[A-Z0-9]+-[A-Z0-9-]+$/i.test(s) && /\d/.test(s) && s.length >= 6;
}

function normalizeDateString(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dmy) {
    let [, d, m, y] = dmy;
    if (y.length === 2) y = `20${y}`;
    const day = Number(d);
    const month = Number(m);
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
      return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
}
function normalizeHeader(cell) {
  return String(cell || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isHeaderRow(firstRow) {
  if (!Array.isArray(firstRow) || firstRow.length === 0) return false;
  const joined = firstRow.map(normalizeHeader);
  return joined.some((h) =>
    /^(cert|certificate|certificate id|cert id|id|ref|name|student|student name|candidate|participant|roll|roll no|roll number|event|domain|track|role|rank)/.test(h)
  );
}

/**
 * Parse an Excel (.xlsx/.xls) or CSV file into normalized certificate rows.
 * Checks whether the first column is Certificate ID (uses it) or Name (auto-generates ID).
 */
const MAX_SPREADSHEET_BYTES = 5 * 1024 * 1024;
const MAX_SPREADSHEET_ROWS = 500;

export async function parseCertificateFile(file) {
  if (!file || typeof file.size !== 'number' || file.size > MAX_SPREADSHEET_BYTES) {
    throw new Error('Spreadsheet exceeds the 5 MB limit.');
  }
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('The uploaded file has no sheets.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false });
  const nonEmptyRows = rawRows.filter((r) => Array.isArray(r) && r.some((cell) => String(cell ?? '').trim() !== ''));

  if (nonEmptyRows.length === 0) {
    throw new Error('The uploaded spreadsheet is empty.');
  }

  const hasHeader = isHeaderRow(nonEmptyRows[0]);
  const allDataRows = hasHeader ? nonEmptyRows.slice(1) : nonEmptyRows;
  if (allDataRows.length > MAX_SPREADSHEET_ROWS) {
    throw new Error(`Maximum ${MAX_SPREADSHEET_ROWS} rows can be imported at once.`);
  }
  const dataRows = allDataRows;

  let colMap = {};
  let firstColMode = 'name'; // 'certificateId' | 'name'

  if (hasHeader) {
    const headers = nonEmptyRows[0].map(normalizeHeader);
    headers.forEach((h, idx) => {
      if (!h) return;
      if (colMap.certificateId === undefined && /(certificate\s*id|cert\s*id|certid|^id$|ref)/.test(h)) {
        colMap.certificateId = idx;
      } else if (colMap.studentName === undefined && /(student\s*name|candidate\s*name|participant|^name$|^student$)/.test(h)) {
        colMap.studentName = idx;
      } else if (colMap.rollNumber === undefined && /(roll|urn|reg)/.test(h)) {
        colMap.rollNumber = idx;
      } else if (colMap.eventOrDomain === undefined && /(event|domain|workshop|program)/.test(h)) {
        colMap.eventOrDomain = idx;
      } else if (colMap.roleOrRank === undefined && /(role|rank|recognition|award|position)/.test(h)) {
        colMap.roleOrRank = idx;
      } else if (colMap.track === undefined && /(track|specialization|stream)/.test(h)) {
        colMap.track = idx;
      } else if (colMap.certificateType === undefined && /(certificate\s*type|cert\s*type|^type$|category|kind)/.test(h)) {
        colMap.certificateType = idx;
      } else if (colMap.issueDate === undefined && /(date|issued)/.test(h)) {
        colMap.issueDate = idx;
      }
    });

    const firstHeader = headers[0] || '';
    if (/(certificate|cert|id|ref)/.test(firstHeader) && !/name/.test(firstHeader)) {
      firstColMode = 'certificateId';
      if (colMap.certificateId === undefined) colMap.certificateId = 0;
      if (colMap.studentName === undefined && headers.length > 1) colMap.studentName = 1;
    } else {
      firstColMode = 'name';
      if (colMap.studentName === undefined) colMap.studentName = 0;
    }
  } else {
    // Headerless sheet: inspect first non-empty row's first column
    const firstVal = dataRows[0]?.[0];
    if (looksLikeCertIdValue(firstVal)) {
      firstColMode = 'certificateId';
      colMap = {
        certificateId: 0,
        studentName: 1,
        rollNumber: 2,
        eventOrDomain: 3,
        roleOrRank: 4,
        track: 5,
        certificateType: 6
      };
    } else {
      firstColMode = 'name';
      colMap = {
        studentName: 0,
        rollNumber: 1,
        eventOrDomain: 2,
        roleOrRank: 3,
        track: 4,
        certificateType: 5
      };
    }
  }

  const rows = [];
  for (const r of dataRows) {
    const getCell = (idx) => (idx !== undefined && r[idx] !== undefined ? String(r[idx]).trim() : '');
    const rawFirst = getCell(0);
    let certificateId = getCell(colMap.certificateId);
    let studentName = getCell(colMap.studentName);

    // Per-row safety check: if first column was assumed to be name but this row has a cert ID and col 1 has a name, handle gracefully
    if (!hasHeader && firstColMode === 'name' && looksLikeCertIdValue(rawFirst) && getCell(1)) {
      certificateId = rawFirst;
      studentName = getCell(1);
    }

    if (!studentName) continue;

    const rawType = getCell(colMap.certificateType).toLowerCase();
    const certificateType = rawType
      ? (rawType.includes('part') ? 'participation' : 'achievement')
      : '';

    rows.push({
      certificateId: certificateId ? certificateId.toUpperCase() : '',
      studentName,
      rollNumber: getCell(colMap.rollNumber),
      eventOrDomain: getCell(colMap.eventOrDomain),
      roleOrRank: getCell(colMap.roleOrRank),
      track: getCell(colMap.track),
      issueDate: normalizeDateString(getCell(colMap.issueDate)),
      certificateType
    });
  }

  return {
    firstColMode,
    hasHeader,
    rows
  };
}

export function downloadSampleCertXlsx() {
  const today = new Date().toISOString().slice(0, 10);
  const sampleRows = [
    {
      Name: 'Aarav Sharma',
      'Roll Number': '1221045',
      Event: 'CodeWars 2026',
      Role: 'Rank 1',
      Track: 'Web Engineering',
      'Issue Date': today,
      'Certificate Type': 'achievement'
    },
    {
      Name: 'Diya Verma',
      'Roll Number': '1221088',
      Event: 'CodeWars 2026',
      Role: 'Participant',
      Track: 'AI & ML',
      'Issue Date': today,
      'Certificate Type': 'participation'
    }
  ];
  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Certificates');
  XLSX.writeFile(workbook, 'codelabs-certificates-template.xlsx');
}
