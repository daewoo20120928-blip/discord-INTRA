export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
<<<<<<< HEAD
  if (/[",\r\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
=======
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  return str;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
<<<<<<< HEAD
  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\r\n');
}
=======
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');
}
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
