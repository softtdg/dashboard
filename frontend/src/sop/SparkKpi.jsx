import { mark } from '../mark'
import { num } from './views'

export function spark(rows, key) {
  return (rows || []).map((row) => row[key] || 0)
}

export function SparkKpi({ label, value, note, tone = '', onClick }) {
  const text = (
    <>
      <p>{label}</p>
      <strong>{typeof value === 'number' ? num(value) : value}</strong>
      {note ? <span>{typeof note === 'string' ? mark(note) : note}</span> : null}
    </>
  )
  if (!onClick) return <div className={`kpi ${tone}`}>{text}</div>
  return (
    <button type="button" className={`kpi ${tone}`} onClick={onClick}>
      {text}
    </button>
  )
}
