import { useState } from 'react'
import { fetchWalletData, isValidInjAddress, type WalletData } from './lib/injective'
import { AddressInput } from './components/AddressInput'
import { BalanceCard } from './components/BalanceCard'
import { StakingCard } from './components/StakingCard'
import { SpotOrdersCard } from './components/SpotOrdersCard'
import { PerpOrdersCard } from './components/PerpOrdersCard'
import { PerpPositionsCard } from './components/PerpPositionsCard'
import { TokenFactoryCard } from './components/TokenFactoryCard'
import { TxHistoryCard } from './components/TxHistoryCard'
import { TradesCard } from './components/TradesCard'

const W = 880

export default function App() {
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<WalletData | null>(null)
  const [queried, setQueried] = useState('')

  async function handleSearch(addr: string) {
    const a = addr.trim()
    if (!isValidInjAddress(a)) {
      setError('Invalid address — must start with inj1 and be 42 characters.')
      return
    }
    setError(null)
    setLoading(true)
    setData(null)
    setQueried(a)
    try {
      setData(await fetchWalletData(a))
    } catch (e) {
      setError('Could not fetch data. Address may have no on-chain activity.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>

      {/* ─── Header ──────────────────────────────────────── */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: '0 20px', height: 56, display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Logo */}
          <button
            onClick={() => { setData(null); setAddress(''); setQueried('') }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}
          >
            <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em' }}>inj.vision</span>
            <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-3)', background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '2px 7px', borderRadius: 99 }}>mainnet</span>
          </button>

          {/* Search — always visible after first use */}
          {(data || loading) && (
            <div style={{ flex: 1 }}>
              <AddressInput value={address} onChange={setAddress} onSearch={handleSearch} loading={loading} />
            </div>
          )}

          <a href="https://github.com" target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none', marginLeft: 'auto', flexShrink: 0 }}
          >GitHub →</a>
        </div>
      </header>

      {/* ─── Main ────────────────────────────────────────── */}
      <main style={{ maxWidth: W, margin: '0 auto', padding: '0 20px 80px' }}>

        {/* Hero — before search */}
        {!data && !loading && (
          <div style={{ paddingTop: 72, paddingBottom: 40, textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--accent-bg)', border: '1px solid rgba(91,94,244,0.2)', borderRadius: 99, padding: '4px 12px', marginBottom: 20 }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)' }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', letterSpacing: '0.05em' }}>Injective Mainnet</span>
            </div>
            <h1 style={{ fontSize: 40, fontWeight: 900, color: 'var(--text)', margin: '0 0 14px', letterSpacing: '-0.04em', lineHeight: 1.05 }}>
              Inspect any Injective wallet
            </h1>
            <p style={{ fontSize: 15, color: 'var(--text-3)', maxWidth: 460, margin: '0 auto 36px', lineHeight: 1.65 }}>
              Full on-chain DeFi state — balances, staking, open orders,
              perp positions, recent trades, and decoded tx history.
            </p>
            <div style={{ maxWidth: 560, margin: '0 auto' }}>
              <AddressInput value={address} onChange={setAddress} onSearch={handleSearch} loading={loading} />
            </div>
            {error && <ErrorBanner msg={error} />}
          </div>
        )}

        {/* Error (after search) */}
        {error && (data || loading) && <ErrorBanner msg={error} />}

        {/* Spinner */}
        {loading && (
          <div style={{ paddingTop: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', border: '2.5px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.7s linear infinite' }} />
            <p style={{ fontSize: 12, color: 'var(--text-3)', margin: 0 }}>Querying chain…</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        )}

        {/* ─── Results ─────────────────────────────────── */}
        {data && !loading && (
          <div style={{ paddingTop: 24 }}>

            {/* Address + summary strip */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              {/* Address */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 10, color: 'var(--text-3)', margin: '0 0 3px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Address</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', flexShrink: 0 }} />
                  <span style={{ fontSize: 12, fontFamily: 'ui-monospace, Consolas, monospace', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{queried}</span>
                </div>
              </div>

              {/* Key stats */}
              <div style={{ display: 'flex', gap: 24, flexShrink: 0 }}>
                <SumStat label="INJ Balance" value={data.injBalance} />
                <SumStat label="Staked" value={data.staking.totalStaked} unit="INJ" />
                <SumStat label="Positions" value={String(data.perpPositions.length)} />
                <SumStat label="Open Orders" value={String(data.openSpotOrders.length + data.openPerpOrders.length)} />
              </div>

              {/* Links */}
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <PillLink href={`https://explorer.injective.network/account/${queried}`}>Explorer ↗</PillLink>
                <button
                  onClick={() => { setData(null); setAddress(''); setQueried('') }}
                  style={{ fontSize: 11, color: 'var(--text-3)', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 7, padding: '5px 11px', cursor: 'pointer' }}
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Row 1: Balances + Staking */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <BalanceCard injBalance={data.injBalance} injBalanceUsd={data.injBalanceUsd} allBalances={data.allBalances} injPrice={data.injPrice} />
              <StakingCard staking={data.staking} />
            </div>

            {/* Perp Positions — full width */}
            {data.perpPositions.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <PerpPositionsCard positions={data.perpPositions} />
              </div>
            )}

            {/* Orders — side by side if both present */}
            {(data.openSpotOrders.length > 0 || data.openPerpOrders.length > 0) && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: data.openSpotOrders.length > 0 && data.openPerpOrders.length > 0 ? '1fr 1fr' : '1fr',
                gap: 12,
                marginBottom: 12,
              }}>
                {data.openSpotOrders.length > 0 && <SpotOrdersCard orders={data.openSpotOrders} />}
                {data.openPerpOrders.length > 0 && <PerpOrdersCard orders={data.openPerpOrders} />}
              </div>
            )}

            {/* Trades + Tx History */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <TradesCard trades={data.recentTrades} />
              <TxHistoryCard txs={data.recentTxs} />
            </div>

            {/* TokenFactory */}
            {data.createdTokens.length > 0 && (
              <TokenFactoryCard tokens={data.createdTokens} address={queried} />
            )}
          </div>
        )}
      </main>

      {/* ─── Footer ──────────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '18px 20px', textAlign: 'center' }}>
        <p style={{ fontSize: 11, color: 'var(--text-3)', margin: 0 }}>inj.vision · reads directly from Injective mainnet · open source</p>
      </footer>
    </div>
  )
}

function SumStat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div style={{ textAlign: 'right' }}>
      <p style={{ fontSize: 10, color: 'var(--text-3)', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
      <p style={{ fontSize: 14, fontFamily: 'ui-monospace, Consolas, monospace', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
        {value}{unit && <span style={{ fontSize: 10, color: 'var(--text-3)', marginLeft: 3 }}>{unit}</span>}
      </p>
    </div>
  )
}

function PillLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      style={{ fontSize: 11, color: 'var(--accent)', background: 'var(--accent-bg)', border: '1px solid rgba(91,94,244,0.2)', borderRadius: 7, padding: '5px 11px', textDecoration: 'none' }}
    >
      {children}
    </a>
  )
}

function ErrorBanner({ msg }: { msg: string }) {
  return (
    <div style={{ marginTop: 12, padding: '10px 16px', borderRadius: 9, background: 'var(--red-bg)', border: '1px solid rgba(220,38,38,0.2)', fontSize: 13, color: 'var(--red)', textAlign: 'center' }}>
      {msg}
    </div>
  )
}
