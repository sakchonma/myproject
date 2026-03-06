import express from 'express'
import cors from "cors"
import morgan from "morgan"
import profileRoutes from './profile'
import FileRoutes from './file'
import AdminRoutes from './admin'
import ProjectTempRoutes from './projectTemp'
import ProjectRoutes from './project'
import ExchangeRoutes from './exchange'
import VoteRoutes from './vote'
import VotingContestRoutes from './votingContest'
import PackageRoutes from "./package"
import RewardRoutes from "./reward"
import balanceRoutes from "./balanceVault"
import CommentRoutes from "./comment"
import BannerRoutes from "./banner"
import ProjectHistoryRoutes from "./projectHistory"
import BetTournamentRoutes from "./betTournament"
import ProjectHighlightRoutes from "./projectHighlight"
import BlogProjectRoutes from "./blogProject"
import TokenHolder from "./tokenHolder"
import StakedUPORoutes from "./stakedUPO"
import TransactionTokenRoutes from "./transactionToken"
import AnalysisRoutes from "./analysis"
import ClaimProjectRoutes from "./claimProject"
import TournamentRoutes from "./tournament"
import OpenApiRoutes from "./openapi"
import IcoRoutes from "./ico"
import GachaRoute from "./gacha"
import ProfileLocationRoutes from "./profileLocation"
import BlogRoutes from "./blogs"
import BlogTempRoutes from "./blogs/blogTemp"
import TagRoutes from "./tag"
import OwnerStakedRoutes from "./ownerStaked/ownerStaked"
import StakingFactoryRoutes from "./ownerStaked/staked"
import MarketplaceRoutes from "./marketplace"
import PermissionRoutes from "./permission"
import SeoRoutes from "./seo"
import InvestorRoutes from "./investor"
import ChainListRoutes from "./chainList"
import ChainRoutes from "./chain"
import StableCoinRoutes from "./stableCoin"
import FeeRoutes from "./fee"
import ClaimRoutes from "./claim"
import NotificationRoutes from ".//notification"
import EventRoutes from "./event"
import ServiceChargeRoutes from "./serviceCharge"
import PointRoutes from "./point"
import LootBoxRoutes from "./lootBox"
import LootBoxTestnetRoutes from "./testnet/openapi"
import LendingRoutes from "./lending"
import ProjectFundraisingRoutes from "./projectFundraising"
import UPOTracker from "./upoTracker"

const router = express.Router()

// options for cors middleware
const options: cors.CorsOptions = {
  // allowedHeaders: [
  //   'X-Requested-With',
  //   'Content-Type',
  //   'Authorization',
  //   'Access-Control-Allow-Origin',
  //   'Access-Control-Allow-Credentials'
  // ],
  // credentials: true,
  // methods: 'GET,OPTIONS,PUT,POST,DELETE',
  // maxAge: 86400,
  // origin: true,
  // exposedHeaders: ["set-cookie"],
  allowedHeaders: ["X-Requested-With", "Content-Type", "Authorization"],
  credentials: true,
  methods: "GET,OPTIONS,PUT,POST,DELETE",
  preflightContinue: false,
  origin: true,
}

// use cors middleware
router.use(cors(options))
router.use(morgan((tokens, req, res) => {
  return [
    tokens.method(req, res),
    tokens.url(req, res),
    tokens.status(req, res),
    tokens.res(req, res, 'content-length'), '-',
    tokens['response-time'](req, res), 'ms'
  ].join(' ')
}))
// enable pre-flight
// @ts-ignore
router.options('*', cors(options))
router.use('/profile', profileRoutes)
router.use('/files', FileRoutes)
router.use('/projecttemp', ProjectTempRoutes)
router.use('/project', ProjectRoutes)
router.use('/admin', AdminRoutes)
router.use('/exchange', ExchangeRoutes)
router.use('/vote', VoteRoutes)
router.use('/votingcontest', VotingContestRoutes)
router.use('/package', PackageRoutes)
router.use('/reward', RewardRoutes)
router.use('/comment', CommentRoutes)
router.use('/balance', balanceRoutes)
router.use('/banner', BannerRoutes)
router.use('/projecthistory', ProjectHistoryRoutes)
router.use('/betTournament', BetTournamentRoutes)
router.use('/highlight', ProjectHighlightRoutes)
router.use('/blogproject', BlogProjectRoutes)
router.use('/tokenholder', TokenHolder)
router.use('/stakedupo', StakedUPORoutes)
router.use('/transactionToken', TransactionTokenRoutes)
router.use('/analysis', AnalysisRoutes)
router.use('/claimproject', ClaimProjectRoutes)
router.use('/tournament', TournamentRoutes)
router.use('/openapi', OpenApiRoutes)
router.use('/ico', IcoRoutes)
router.use('/gacha', GachaRoute)
router.use('/profilelocation', ProfileLocationRoutes)
router.use('/blogtemp', BlogTempRoutes)
router.use('/blog', BlogRoutes)
router.use('/tag', TagRoutes)
router.use('/ownerstaked', OwnerStakedRoutes)
router.use('/staked', StakingFactoryRoutes)
router.use('/v1/marketplace', MarketplaceRoutes)
router.use('/permission', PermissionRoutes)
router.use('/seo', SeoRoutes)
router.use('/investor', InvestorRoutes)
router.use('/chain-list', ChainListRoutes)
router.use('/chain', ChainRoutes)
router.use('/manage-stablecoin', StableCoinRoutes)
router.use('/fees', FeeRoutes)
router.use('/v1/claim', ClaimRoutes)
router.use('/v1/admin', AdminRoutes)
router.use('/v1/notification', NotificationRoutes)
router.use('/v1/event', EventRoutes)
router.use('/service-charge', ServiceChargeRoutes)
router.use('/v1/point', PointRoutes)
router.use('/v1/openapi', OpenApiRoutes)
router.use('/v1/lootbox', LootBoxRoutes)
router.use('/v1/lending', LendingRoutes)
router.use('/testnet/openapi', LootBoxTestnetRoutes)
router.use('/v1/fundforio', ProjectFundraisingRoutes)
router.use('/v1/upotracker', UPOTracker)
export default router