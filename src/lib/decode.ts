const TYPE_MAP: Record<string, string> = {
  // Exchange — Spot
  '/injective.exchange.v1beta1.MsgCreateSpotLimitOrder': 'Placed spot limit order',
  '/injective.exchange.v1beta1.MsgCreateSpotMarketOrder': 'Placed spot market order',
  '/injective.exchange.v1beta1.MsgCancelSpotOrder': 'Cancelled spot order',
  '/injective.exchange.v1beta1.MsgBatchCancelSpotOrders': 'Batch cancelled spot orders',
  '/injective.exchange.v1beta1.MsgInstantSpotMarketLaunch': 'Launched spot market',

  // Exchange — Derivatives
  '/injective.exchange.v1beta1.MsgCreateDerivativeLimitOrder': 'Placed perp limit order',
  '/injective.exchange.v1beta1.MsgCreateDerivativeMarketOrder': 'Placed perp market order',
  '/injective.exchange.v1beta1.MsgCancelDerivativeOrder': 'Cancelled perp order',
  '/injective.exchange.v1beta1.MsgBatchCancelDerivativeOrders': 'Batch cancelled perp orders',
  '/injective.exchange.v1beta1.MsgIncreasePositionMargin': 'Added margin to position',
  '/injective.exchange.v1beta1.MsgDecreasePositionMargin': 'Removed margin from position',
  '/injective.exchange.v1beta1.MsgLiquidatePosition': 'Liquidated position',
  '/injective.exchange.v1beta1.MsgInstantPerpsMarketLaunch': 'Launched perp market',
  '/injective.exchange.v1beta1.MsgBatchUpdateOrders': 'Batch order update',

  // Exchange — Subaccount
  '/injective.exchange.v1beta1.MsgDeposit': 'Deposited to subaccount',
  '/injective.exchange.v1beta1.MsgWithdraw': 'Withdrew from subaccount',
  '/injective.exchange.v1beta1.MsgExternalTransfer': 'Transferred between subaccounts',

  // Bank
  '/cosmos.bank.v1beta1.MsgSend': 'Sent tokens',
  '/cosmos.bank.v1beta1.MsgMultiSend': 'Sent tokens (multi)',

  // Staking
  '/cosmos.staking.v1beta1.MsgDelegate': 'Delegated INJ',
  '/cosmos.staking.v1beta1.MsgUndelegate': 'Undelegated INJ',
  '/cosmos.staking.v1beta1.MsgBeginRedelegate': 'Redelegated INJ',
  '/cosmos.staking.v1beta1.MsgCancelUnbondingDelegation': 'Cancelled unbonding',

  // Distribution
  '/cosmos.distribution.v1beta1.MsgWithdrawDelegatorReward': 'Claimed staking rewards',
  '/cosmos.distribution.v1beta1.MsgWithdrawValidatorCommission': 'Claimed validator commission',
  '/cosmos.distribution.v1beta1.MsgFundCommunityPool': 'Funded community pool',

  // Governance
  '/cosmos.gov.v1beta1.MsgSubmitProposal': 'Submitted governance proposal',
  '/cosmos.gov.v1beta1.MsgVote': 'Voted on proposal',
  '/cosmos.gov.v1beta1.MsgDeposit': 'Deposited on proposal',

  // TokenFactory
  '/injective.tokenfactory.v1beta1.MsgCreateDenom': 'Created token',
  '/injective.tokenfactory.v1beta1.MsgMint': 'Minted tokens',
  '/injective.tokenfactory.v1beta1.MsgBurn': 'Burned tokens',
  '/injective.tokenfactory.v1beta1.MsgSetDenomMetadata': 'Set token metadata',
  '/injective.tokenfactory.v1beta1.MsgChangeAdmin': 'Changed token admin',

  // IBC
  '/ibc.core.channel.v1.MsgRecvPacket': 'Received IBC packet',
  '/ibc.applications.transfer.v1.MsgTransfer': 'Sent IBC transfer',

  // Wasm
  '/cosmwasm.wasm.v1.MsgExecuteContract': 'Executed contract',
  '/cosmwasm.wasm.v1.MsgInstantiateContract': 'Instantiated contract',
  '/cosmwasm.wasm.v1.MsgStoreCode': 'Uploaded contract code',

  // Auction
  '/injective.auction.v1beta1.MsgBid': 'Bid in burn auction',
}

export function decodeMessage(type: string, _value?: unknown): string {
  if (!type) return 'Unknown'
  const known = TYPE_MAP[type]
  if (known) return known
  // Strip module prefix and convert to readable
  const parts = type.split('.')
  const name = parts[parts.length - 1] ?? type
  // CamelCase → words: MsgCreateSpotLimitOrder → Msg Create Spot Limit Order
  return name.replace(/([A-Z])/g, ' $1').trim().replace(/^Msg /, '')
}
