import {
  ChainGrpcBankApi,
  ChainGrpcStakingApi,
  ChainGrpcDistributionApi,
  ChainGrpcTokenFactoryApi,
  IndexerGrpcExplorerApi,
  IndexerGrpcSpotApi,
  IndexerGrpcDerivativesApi,
  IndexerGrpcOracleApi,
  getDefaultSubaccountId,
} from '@injectivelabs/sdk-ts'
import { Network, getNetworkEndpoints } from '@injectivelabs/networks'
import { decodeMessage } from './decode'

const ENDPOINTS = getNetworkEndpoints(Network.Mainnet)

export const bankApi = new ChainGrpcBankApi(ENDPOINTS.grpc)
export const stakingApi = new ChainGrpcStakingApi(ENDPOINTS.grpc)
export const distributionApi = new ChainGrpcDistributionApi(ENDPOINTS.grpc)
export const tokenFactoryApi = new ChainGrpcTokenFactoryApi(ENDPOINTS.grpc)
export const explorerApi = new IndexerGrpcExplorerApi(ENDPOINTS.indexer)
export const spotApi = new IndexerGrpcSpotApi(ENDPOINTS.indexer)
export const derivativesApi = new IndexerGrpcDerivativesApi(ENDPOINTS.indexer)
export const oracleApi = new IndexerGrpcOracleApi(ENDPOINTS.indexer)

export const INJ_DENOM = 'inj'
export const USDT_DENOM = 'peggy0xdAC17F958D2ee523a2206206994597C13D831ec7'

export function toINJ(amount: string | number): string {
  const raw = typeof amount === 'string' ? BigInt(amount || '0') : BigInt(Math.floor(amount))
  const inj = Number(raw) / 1e18
  return inj.toLocaleString('en-US', { maximumFractionDigits: 4 })
}

export function isValidInjAddress(addr: string): boolean {
  return /^inj1[a-z0-9]{38}$/.test(addr)
}

export function shortDenom(denom: string): string {
  if (denom === 'inj') return 'INJ'
  if (denom === USDT_DENOM) return 'USDT'
  if (denom.startsWith('peggy0x')) return 'ERC20/' + denom.slice(7, 13) + '…'
  if (denom.startsWith('ibc/')) return 'IBC/' + denom.slice(4, 10) + '…'
  if (denom.startsWith('factory/')) {
    const parts = denom.split('/')
    return parts[parts.length - 1]?.slice(0, 14) ?? denom.slice(0, 14)
  }
  return denom.slice(0, 18)
}

export interface Delegation {
  validatorAddress: string
  amount: string
}

export interface UnbondingEntry {
  validatorAddress: string
  amount: string
  completionTime: string
}

export interface SpotOrder {
  marketId: string
  ticker: string
  side: string
  price: string
  quantity: string
  filledQuantity: string
  orderType: string
}

export interface PerpOrder {
  marketId: string
  ticker: string
  side: string
  price: string
  quantity: string
  filledQuantity: string
  orderType: string
}

export interface PerpPosition {
  marketId: string
  ticker: string
  direction: string
  quantity: string
  entryPrice: string
  markPrice: string
  unrealizedPnl: string
  unrealizedPnlPct: string
  margin: string
  marginRatio: string
  liquidationPrice: string
}

export interface Trade {
  marketId: string
  ticker: string
  direction: string
  price: string
  quantity: string
  executedAt: number
  fee: string
  type: 'spot' | 'perp'
  pnl?: string
  isLiquidation?: boolean
}

export interface RecentTx {
  txHash: string
  blockNumber: number
  blockTimestamp: string
  summary: string[]
}

export interface WalletData {
  injBalance: string
  injBalanceUsd: string
  allBalances: { denom: string; amount: string; displayAmount: string }[]
  staking: {
    delegations: Delegation[]
    totalStaked: string
    totalStakedUsd: string
    pendingRewards: string
    unbonding: UnbondingEntry[]
  }
  openSpotOrders: SpotOrder[]
  openPerpOrders: PerpOrder[]
  perpPositions: PerpPosition[]
  recentTrades: Trade[]
  createdTokens: string[]
  recentTxs: RecentTx[]
  injPrice: number
}

type MarketMap = Record<string, string>

export async function fetchWalletData(address: string): Promise<WalletData> {
  const subaccountId = getDefaultSubaccountId(address)

  // Fire everything in parallel
  const [
    balancesResult,
    delegationsResult,
    unbondingResult,
    rewardsResult,
    createdTokensResult,
    spotMarketsResult,
    perpMarketsResult,
    spotOrdersResult,
    perpOrdersResult,
    perpPositionsResult,
    spotTradesResult,
    perpTradesResult,
    txsResult,
    oracleListResult,
  ] = await Promise.allSettled([
    bankApi.fetchBalances(address),
    stakingApi.fetchDelegations({ injectiveAddress: address }),
    stakingApi.fetchUnbondingDelegations({ injectiveAddress: address }),
    distributionApi.fetchDelegatorRewards(address),
    tokenFactoryApi.fetchDenomsFromCreator(address),
    spotApi.fetchMarkets({ marketStatus: 'active' }),
    derivativesApi.fetchMarkets({ marketStatus: 'active' }),
    spotApi.fetchOrders({ subaccountId }),
    derivativesApi.fetchOrders({ subaccountId }),
    derivativesApi.fetchPositions({ subaccountId }),
    spotApi.fetchTrades({ subaccountId, pagination: { limit: 20 } }),
    derivativesApi.fetchTrades({ subaccountId, pagination: { limit: 20 } }),
    explorerApi.fetchAccountTx({ address, limit: 10 }),
    oracleApi.fetchOracleList(),
  ])

  // ── Oracle price for INJ ──────────────────────────────────────────
  let injPrice = 0
  if (oracleListResult.status === 'fulfilled') {
    const feeds = oracleListResult.value as { symbol?: string; baseSymbol?: string; quoteSymbol?: string; price?: string }[]
    const injFeed = feeds.find(
      (f) => (f.baseSymbol === 'INJ' && f.quoteSymbol === 'USDT') ||
             f.symbol === 'INJ/USDT' ||
             (f.baseSymbol === 'INJ' && !f.quoteSymbol)
    )
    if (injFeed) injPrice = Number(injFeed.price ?? 0)
  }

  // ── Market maps (marketId → ticker) ──────────────────────────────
  const spotMarketMap: MarketMap = {}
  if (spotMarketsResult.status === 'fulfilled') {
    for (const m of spotMarketsResult.value) {
      spotMarketMap[m.marketId] = m.ticker
    }
  }

  const perpMarketMap: MarketMap = {}
  if (perpMarketsResult.status === 'fulfilled') {
    for (const m of perpMarketsResult.value) {
      perpMarketMap[m.marketId] = m.ticker
    }
  }

  // ── Balances ──────────────────────────────────────────────────────
  let injBalance = '0'
  let injBalanceUsd = '0'
  let allBalances: WalletData['allBalances'] = []

  if (balancesResult.status === 'fulfilled') {
    const bals = balancesResult.value.balances
    const injBal = bals.find((b) => b.denom === INJ_DENOM)
    const rawInj = injBal ? Number(BigInt(injBal.amount)) / 1e18 : 0
    injBalance = rawInj.toLocaleString('en-US', { maximumFractionDigits: 4 })
    injBalanceUsd = injPrice > 0
      ? (rawInj * injPrice).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
      : ''
    allBalances = bals.map((b) => {
      let displayAmount = b.amount
      if (b.denom === INJ_DENOM) {
        displayAmount = rawInj.toLocaleString('en-US', { maximumFractionDigits: 4 })
      } else if (b.denom === USDT_DENOM) {
        displayAmount = (Number(b.amount) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 2 })
      }
      return { denom: b.denom, amount: b.amount, displayAmount }
    })
  }

  // ── Staking ───────────────────────────────────────────────────────
  const staking: WalletData['staking'] = {
    delegations: [],
    totalStaked: '0',
    totalStakedUsd: '',
    pendingRewards: '0',
    unbonding: [],
  }

  if (delegationsResult.status === 'fulfilled') {
    const dels = delegationsResult.value.delegations ?? []
    let totalRaw = BigInt(0)
    staking.delegations = dels.map((d) => {
      const shares = d.delegation?.shares ? BigInt(Math.floor(Number(d.delegation.shares))) : BigInt(0)
      totalRaw += shares
      return {
        validatorAddress: d.delegation?.validatorAddress ?? '',
        amount: toINJ(shares.toString()),
      }
    })
    const totalInj = Number(totalRaw) / 1e18
    staking.totalStaked = totalInj.toLocaleString('en-US', { maximumFractionDigits: 4 })
    staking.totalStakedUsd = injPrice > 0
      ? (totalInj * injPrice).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
      : ''
  }

  if (unbondingResult.status === 'fulfilled') {
    // Entries are already flattened — each has validatorAddress, balance (raw), completionTime (unix seconds)
    const entries = unbondingResult.value.unbondingDelegations ?? []
    for (const u of entries as { validatorAddress?: string; balance?: string; completionTime?: number }[]) {
      staking.unbonding.push({
        validatorAddress: u.validatorAddress ?? '',
        amount: toINJ(u.balance ?? '0'),
        completionTime: u.completionTime
          ? new Date(u.completionTime * 1000).toLocaleDateString()
          : '',
      })
    }
  }

  if (rewardsResult.status === 'fulfilled') {
    let totalRewardRaw = 0
    for (const r of rewardsResult.value) {
      for (const coin of r.rewards) {
        if (coin.denom === INJ_DENOM || coin.denom === 'inj') {
          totalRewardRaw += Number(coin.amount)
        }
      }
    }
    staking.pendingRewards = totalRewardRaw.toLocaleString('en-US', { maximumFractionDigits: 4 })
  }

  // ── Created tokens ────────────────────────────────────────────────
  const createdTokens: string[] =
    createdTokensResult.status === 'fulfilled' ? (createdTokensResult.value as string[]) : []

  // ── Spot orders ───────────────────────────────────────────────────
  const openSpotOrders: SpotOrder[] = []
  if (spotOrdersResult.status === 'fulfilled') {
    for (const o of (spotOrdersResult.value.orders ?? []).slice(0, 30)) {
      openSpotOrders.push({
        marketId: o.marketId,
        ticker: spotMarketMap[o.marketId] ?? o.marketId.slice(0, 10) + '…',
        side: o.orderSide,
        price: Number(o.price).toPrecision(6),
        quantity: Number(o.quantity).toPrecision(6),
        filledQuantity: Number(o.filledQuantity).toPrecision(6),
        orderType: o.orderType,
      })
    }
  }

  // ── Perp orders ───────────────────────────────────────────────────
  const openPerpOrders: PerpOrder[] = []
  if (perpOrdersResult.status === 'fulfilled') {
    for (const o of (perpOrdersResult.value.orders ?? []).slice(0, 30)) {
      openPerpOrders.push({
        marketId: o.marketId,
        ticker: perpMarketMap[o.marketId] ?? o.marketId.slice(0, 10) + '…',
        side: o.orderSide,
        price: Number(o.price).toPrecision(6),
        quantity: Number(o.quantity).toPrecision(6),
        filledQuantity: Number(o.filledQuantity).toPrecision(6),
        orderType: o.orderType,
      })
    }
  }

  // ── Perp positions ────────────────────────────────────────────────
  const perpPositions: PerpPosition[] = []
  if (perpPositionsResult.status === 'fulfilled') {
    for (const p of (perpPositionsResult.value.positions ?? []).slice(0, 20)) {
      const entry = Number(p.entryPrice)
      const mark = Number(p.markPrice)
      const qty = Number(p.quantity)
      const margin = Number(p.margin)

      const rawPnl = p.direction === 'long'
        ? (mark - entry) * qty
        : (entry - mark) * qty
      const pnlPct = margin > 0 ? (rawPnl / margin) * 100 : 0
      const marginRatio = mark > 0 && qty > 0 ? (margin / (mark * qty)) * 100 : 0

      perpPositions.push({
        marketId: p.marketId,
        ticker: p.ticker ?? perpMarketMap[p.marketId] ?? p.marketId.slice(0, 10) + '…',
        direction: p.direction,
        quantity: qty.toPrecision(6),
        entryPrice: fmtPrice(entry),
        markPrice: fmtPrice(mark),
        unrealizedPnl: rawPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }),
        unrealizedPnlPct: pnlPct.toFixed(2) + '%',
        margin: fmtPrice(margin),
        marginRatio: marginRatio.toFixed(2) + '%',
        liquidationPrice: fmtPrice(Number(p.liquidationPrice)),
      })
    }
  }

  // ── Recent trades ─────────────────────────────────────────────────
  const recentTrades: Trade[] = []

  if (spotTradesResult.status === 'fulfilled') {
    for (const t of (spotTradesResult.value.trades ?? []).slice(0, 15)) {
      recentTrades.push({
        marketId: t.marketId,
        ticker: spotMarketMap[t.marketId] ?? t.marketId.slice(0, 10) + '…',
        direction: t.tradeDirection,
        price: fmtPrice(Number(t.price)),
        quantity: Number(t.quantity).toPrecision(5),
        executedAt: t.executedAt,
        fee: t.fee,
        type: 'spot',
      })
    }
  }

  if (perpTradesResult.status === 'fulfilled') {
    for (const t of (perpTradesResult.value.trades ?? []).slice(0, 15)) {
      recentTrades.push({
        marketId: t.marketId,
        ticker: perpMarketMap[t.marketId] ?? t.marketId.slice(0, 10) + '…',
        direction: t.tradeDirection,
        price: fmtPrice(Number(t.executionPrice)),
        quantity: Number(t.executionQuantity).toPrecision(5),
        executedAt: t.executedAt,
        fee: t.fee,
        type: 'perp',
        pnl: t.pnl ? Number(t.pnl).toFixed(4) : undefined,
        isLiquidation: t.isLiquidation,
      })
    }
  }

  // Sort all trades by time descending
  recentTrades.sort((a, b) => b.executedAt - a.executedAt)

  // ── Recent txs ────────────────────────────────────────────────────
  const recentTxs: RecentTx[] = []
  if (txsResult.status === 'fulfilled') {
    for (const tx of (txsResult.value.txs ?? []).slice(0, 10)) {
      const msgs = (tx.messages as { type?: string; value?: unknown }[]) ?? []
      recentTxs.push({
        txHash: tx.hash,
        blockNumber: tx.blockNumber,
        blockTimestamp: tx.blockTimestamp,
        summary: msgs.map((m) => decodeMessage(m.type ?? '', m.value)),
      })
    }
  }

  return {
    injBalance,
    injBalanceUsd,
    allBalances,
    staking,
    openSpotOrders,
    openPerpOrders,
    perpPositions,
    recentTrades,
    createdTokens,
    recentTxs,
    injPrice,
  }
}

function fmtPrice(n: number): string {
  if (n === 0) return '0'
  if (n < 0.0001) return n.toExponential(4)
  if (n < 1) return n.toPrecision(4)
  if (n < 10000) return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 })
}
