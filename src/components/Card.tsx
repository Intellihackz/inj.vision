import { ReactNode } from 'react'

interface Props {
  title: string
  count?: number
  children: ReactNode
  empty?: string
}

export function Card({ title, count, children, empty }: Props) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '14px',
      padding: '18px 20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <span style={{
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: 'var(--text-3)',
        }}>
          {title}
        </span>
        {count !== undefined && (
          <span style={{
            fontSize: '10px',
            color: 'var(--text-3)',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            padding: '1px 7px',
            borderRadius: '99px',
          }}>
            {count}
          </span>
        )}
      </div>
      {count === 0 && empty ? (
        <p style={{ fontSize: '13px', color: 'var(--text-3)', fontStyle: 'italic', margin: 0 }}>
          {empty}
        </p>
      ) : (
        children
      )}
    </div>
  )
}
