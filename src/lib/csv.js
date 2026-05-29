function escapeCell(v) {
  const s = String(v ?? '')
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function toCSV(rows, headers) {
  const lines = []
  lines.push(headers.map(escapeCell).join(','))
  for (const r of rows) {
    lines.push(headers.map((h) => escapeCell(r[h])).join(','))
  }
  return lines.join('\n')
}

export function downloadTextFile({ filename, content, mime = 'text/plain' }) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

