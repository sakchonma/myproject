import express from 'express'
import profileRoutes from './profile'
import projectTempRoutes from './projectTemp'
import judgesRoutes from "./judges"
import votingContestRoutes from "./votingContest"
import PackageListRoutes from "./package"
import CommentRoutes from "./comment"
import BannerRoutes from "./banner"
import FileRoutes from "./file"
import BetTourRoutes from "./betTournament"
import PrivkeyRoutes from "./privkey"
import ProjectHighlightRoutes from "./projectHighlight"
import BlogProjectRoutes from "./blogProject"
import ProjectRoutes from "./project"
import StakedUPORoutes from "./stakedUPO"
import AnalysisScoreRoutes from "./analysisScore"
import ClaimProjectRoutes from "./claimProject"
import IcoRoutes from "./ico"
import GachaRoutes from "./gacha"
import TagRoutes from "./tags"
import BlogRoutes from "./blogs"
import TournamentRoutes from "./tournament"
import ChainRoutes from "./chain"
import SeoRoutes from "./seo"
import OwnerStakedRoutes from "./ownerStaked"
import PermissionRoutes from "./permission"
import ChainListRoutes from "./chainList"
import StableCoinRoutes from "./stableCoin"
import ClaimRoutes from "./claim"
import CurrencyRoutes from "./currency"
import FeatureRoutes from "./feature"
import OpenApiRoutes from "./openapi"
import ServiceChargeRoutes from "./serviceCharge"

const router = express.Router()
router.use('/profile', profileRoutes)
router.use('/projecttemp', projectTempRoutes)
router.use('/judges', judgesRoutes)
router.use('/votingcontest', votingContestRoutes)
router.use('/package', PackageListRoutes)
router.use('/comment', CommentRoutes)
router.use('/banner', BannerRoutes)
router.use('/files', FileRoutes)
router.use('/betTournament', BetTourRoutes)
router.use('/privkey', PrivkeyRoutes)
router.use('/highlight', ProjectHighlightRoutes)
router.use('/blogproject', BlogProjectRoutes)
router.use('/project', ProjectRoutes)
router.use('/stakedupo', StakedUPORoutes)
router.use('/analysisscore', AnalysisScoreRoutes)
router.use('/claimproject', ClaimProjectRoutes)
router.use('/ico', IcoRoutes)
router.use('/gacha', GachaRoutes)
router.use('/tag', TagRoutes)
router.use('/blog', BlogRoutes)
router.use('/tournament', TournamentRoutes)
router.use('/chain', ChainRoutes)
router.use('/seo', SeoRoutes)
router.use('/ownerstaked', OwnerStakedRoutes)
router.use('/permission', PermissionRoutes)
router.use('/chain-list', ChainListRoutes)
router.use('/manage-stablecoin', StableCoinRoutes)
router.use('/claim', ClaimRoutes)
router.use('/currency', CurrencyRoutes)
router.use('/feature', FeatureRoutes)
router.use('/openapi', OpenApiRoutes)
router.use('/service-charge', ServiceChargeRoutes)

export default router