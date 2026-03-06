import Web3 from 'web3'
import {
  AbiItem
} from 'web3-utils'
import abiVoting from '../abi/Voting.json'
import abiPackage from '../abi/Packages.json'
import abiBalanceVault from '../abi/BalanceVault.json'
import abiBalanceVaultV2 from '../abi/BalanceVaultV2.json'
import abiBettingVault from '../abi/Betting.json'
import abiStakingLevel from '../abi/StakingLevel.json'
import abiTournamentService from '../abi/TournamentService.json'
import abiTournamentV2Service from '../abi/TournamentServiceV2.json'
import abiICOFactoryService from '../abi/ICOFactory.json'
import abiICOPaymentService from '../abi/ICOPayment.json'
import abiBettingV2Service from '../abi/BettingV2.json'
import abiBettingV3Service from '../abi/BettingV3.json'
import abiGachaponService from '../abi/GachaponService.json'
import abiBloggingService from '../abi/Blogging.json'
import abiStakingFactoryService from '../abi/StakingFactory.json'
import abiStakingPaymentService from '../abi/StakingPayment.json'
import abiMarketplace from '../abi/Marketplace.json'
import abiLootBox from '../abi/LootBoxService.json'
import abiLootBoxKey from '../abi/LootBoxKey.json'
import abiLending from '../abi/Lending.json'
const web3 = new Web3(new Web3.providers.HttpProvider(process.env.RPC_URL || ''))
const web3Binance = new Web3(new Web3.providers.HttpProvider(process.env.RPC_BINANCE_URL || ''))

const contractsVote = new web3.eth.Contract(
  abiVoting.abi as AbiItem[],
  process.env.VOTE_ADDRESS
)

const contractsVault = new web3.eth.Contract(
  abiBalanceVault.abi as AbiItem[],
  process.env.VAULT_ADDRESS
)

const contractsVaultV2 = new web3.eth.Contract(
  abiBalanceVaultV2.abi as AbiItem[],
  process.env.VAULT_ADDRESS_V2
)

const contractsPackage = new web3.eth.Contract(
  abiPackage.abi as AbiItem[],
  process.env.PACKAGE_ADDRESS
)

const contractsBetting = new web3.eth.Contract(
  abiBettingVault.abi as AbiItem[],
  process.env.BETTING_ADDRESS
)

const contractsStakingLevel = new web3.eth.Contract(
  abiStakingLevel.abi as AbiItem[],
  process.env.STAKING_LEVEL_ADDRESS
)

const contractsTournamentService = new web3.eth.Contract(
  abiTournamentService.abi as AbiItem[],
  process.env.TOURNAMENT_ADDRESS
)

const contractsTournamentServiceV2 = new web3.eth.Contract(
  abiTournamentV2Service.abi as AbiItem[],
  process.env.TOURNAMENT_V2_ADDRESS
)

const contractsGetTournamentCreated = new web3.eth.Contract(
  abiTournamentService.abi as AbiItem[],
  process.env.TOURNAMENT_ADDRESS
)

const contractsIcoFactoryService = new web3.eth.Contract(
  abiICOFactoryService.abi as AbiItem[],
  process.env.ICO_FACTORY_ADDRESS
)

const contractsIcoPaymentService = new web3.eth.Contract(
  abiICOPaymentService.abi as AbiItem[],
  process.env.ICO_PAYMENT_ADDRESS
)
const contractsBettingV2 = new web3.eth.Contract(
  abiBettingV2Service.abi as AbiItem[],
  process.env.BETTING_TOURNAMENT_ADDRESS
)

const contractsBettingV3 = new web3.eth.Contract(
  abiBettingV3Service.abi as AbiItem[],
  process.env.BETTING_TOURNAMENT_V3_ADDRESS
)

const contractsIcoFactoryBinanceService = new web3Binance.eth.Contract(
  abiICOFactoryService.abi as AbiItem[],
  process.env.ICO_FACTORY_BINANCE_ADDRESS
)

const contractsGachaponService = new web3.eth.Contract(
  abiGachaponService.abi as AbiItem[],
  process.env.GACHAPON_ADDRESS
)

const contractsBloggingService = new web3.eth.Contract(
  abiBloggingService.abi as AbiItem[],
  process.env.BLOGING_ADDRESS
)

const contractStakingFactoryService = new web3.eth.Contract(
  abiStakingFactoryService.abi as AbiItem[],
  process.env.STAKING_FACTORY_ADDRESS
)

const contractStakingPaymentService = new web3.eth.Contract(
  abiStakingPaymentService.abi as AbiItem[],
  process.env.STAKING_PAYMENT_ADDRESS
)

const contractsMarketplace = new web3.eth.Contract(
  abiMarketplace.abi as AbiItem[],
  process.env.MARKETPLACE_ADDRESS
)

const contractsLootBox = new web3.eth.Contract(
  abiLootBox.abi as AbiItem[],
  process.env.LOOTBOX_ADDRESS
)

const contractsLootBoxKey = new web3.eth.Contract(
  abiLootBoxKey.abi as AbiItem[],
  process.env.LOOTBOX_KEY_ADDRESS
)

const contractsLending = new web3.eth.Contract(
  abiLending.abi as AbiItem[],
  process.env.LENDING_ADDRESS
)

export {
  web3,
  web3Binance,
  contractsVote,
  contractsVault,
  contractsVaultV2,
  contractsPackage,
  contractsBetting,
  contractsStakingLevel,
  contractsTournamentService,
  contractsTournamentServiceV2,
  contractsIcoFactoryService,
  contractsIcoPaymentService,
  contractsBettingV2,
  contractsIcoFactoryBinanceService,
  contractsGachaponService,
  contractsGetTournamentCreated,
  contractsBloggingService,
  contractStakingFactoryService,
  contractsBettingV3,
  contractsMarketplace,
  contractStakingPaymentService,
  contractsLootBox,
  contractsLootBoxKey,
  contractsLending
}