interface Props {
  value: string
  onChange: (v: string) => void
  onSearch: (v: string) => void
  loading: boolean
}

export function AddressInput({ value, onChange, onSearch, loading }: Props) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSearch(value) }}
      style={{ display: 'flex', gap: '8px' }}
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste an inj1... address"
        spellCheck={false}
        style={{
          flex: 1,
          background: 'var(--surface)',
          border: '1.5px solid var(--border)',
          borderRadius: '10px',
          padding: '12px 16px',
          fontSize: '13px',
          fontFamily: 'ui-monospace, Consolas, monospace',
          color: 'var(--text)',
          outline: 'none',
          transition: 'border-color 0.15s, box-shadow 0.15s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}
        onFocus={(e) => {
          e.target.style.borderColor = 'var(--accent)'
          e.target.style.boxShadow = '0 0 0 3px rgba(91,94,244,0.12)'
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'var(--border)'
          e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'
        }}
      />
      <button
        type="submit"
        disabled={loading || !value.trim()}
        style={{
          padding: '12px 22px',
          background: 'var(--accent)',
          border: 'none',
          borderRadius: '10px',
          color: '#fff',
          fontSize: '13px',
          fontWeight: 600,
          cursor: loading || !value.trim() ? 'not-allowed' : 'pointer',
          opacity: loading || !value.trim() ? 0.4 : 1,
          transition: 'opacity 0.15s',
          whiteSpace: 'nowrap',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}
      >
        {loading ? 'Loading…' : 'Inspect'}
      </button>
    </form>
  )
}
