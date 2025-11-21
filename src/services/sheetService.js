/**
 * Fetch CSV from a public Google Sheets CSV export URL or any CSV file URL.
 * Example Google Sheets public export URL:
 * https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/export?format=csv&gid=0
 */
export async function fetchCsvFromSheet(url) {
  if (!url) throw new Error('シートのURLを入力してください')
  const res = await fetch(url)
  if (!res.ok) throw new Error('シートの取得に失敗しました: ' + res.status)
  const text = await res.text()
  return parseCsv(text)
}

function parseCsv(text) {
  // Very small CSV parser: split lines and commas. Handles simple quoted values.
  const rows = []
  const lines = text.split(/\r?\n/)
  for (const line of lines) {
    if (!line) continue
    const cells = []
    let cur = ''
    let inQuote = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        if (inQuote && line[i + 1] === '"') {
          cur += '"'
          i++
        } else {
          inQuote = !inQuote
        }
      } else if (ch === ',' && !inQuote) {
        cells.push(cur)
        cur = ''
      } else {
        cur += ch
      }
    }
    cells.push(cur)
    rows.push(cells)
  }
  return rows
}
