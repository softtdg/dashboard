const MARK = /(\d[\d,]*(?:\.\d+)?%?|\blate\b|\boverdue\b|\bstill short\b|\bpast\b)/gi

export function mark(text) {
  const value = String(text ?? '')
  const parts = value.split(MARK)
  if (parts.length === 1) return value
  return parts.map((part, index) => {
    if (!part) return null
    if (/^\d/.test(part)) return <b key={index} className="hl">{part}</b>
    if (/^(late|overdue|still short)$/i.test(part)) return <b key={index} className="hl bad">{part}</b>
    if (/^past$/i.test(part)) return <b key={index} className="hl warn">{part}</b>
    return part
  })
}

export function Findings({ items }) {
  if (!items?.length) return null
  return (
    <section className="findings">
      {items.map((item) => <p key={item}>{mark(item)}</p>)}
    </section>
  )
}
