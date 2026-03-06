import express from "express"
import {
    InviteInvestorSchema,
    InviteInvestor,
    ListInvestorSchema,
    ListInvestor,
    DetailInvestor,
    DetailInvestorSchema,
    ListInvestorEventOwnerSchema,
    ListInvestorEventOwner,
    UpdateInvestorProviderSchema,
    UpdateInvestorProvider,
    DetailInvestorEventOwnerSchema,
    DetailInvestorEventOwner,
    InvestorOwnerEventPinSchema,
    InvestorOwnerEventPin,
    ApproveInvestorOwnerSchema,
    ApproveInvestorOwner,
    DetailInvestorProviderOwnerSchema,
    DetailInvestorProviderOwner,
    ListInvestorProviderOwnerSchema,
    ListInvestorProviderOwner,
    PinInvestorProviderOwnerSchema,
    PinInvestorProviderOwner,
    UpdateIsDoneInvestorOwnerEventSchema,
    UpdateIsDoneInvestorOwnerEvent,
    ListInvestorProviderRequestOwnerSchema,
    ListInvestorProviderRequestOwner
} from "../../controllers/investor/owner"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/invite/investor", authorize(), InviteInvestorSchema, InviteInvestor)
router.post("/investor/list", authorize(), ListInvestorSchema, ListInvestor)
router.put("/investor/event/done", authorize(), UpdateIsDoneInvestorOwnerEventSchema, UpdateIsDoneInvestorOwnerEvent)
router.post("/investor/detail", authorize(), DetailInvestorSchema, DetailInvestor)
router.put("/provider/updatestatus", authorize(), UpdateInvestorProviderSchema, UpdateInvestorProvider)
router.put("/approve", authorize(), ApproveInvestorOwnerSchema, ApproveInvestorOwner)

router.post("/event/list", authorize(), ListInvestorEventOwnerSchema, ListInvestorEventOwner)
router.post("/event/detail", authorize(), DetailInvestorEventOwnerSchema, DetailInvestorEventOwner)
router.put("/event/pin", authorize(), InvestorOwnerEventPinSchema, InvestorOwnerEventPin)

router.post("/provider/detail", authorize(), DetailInvestorProviderOwnerSchema, DetailInvestorProviderOwner)
router.post("/provider/list", authorize(), ListInvestorProviderOwnerSchema, ListInvestorProviderOwner)
router.put("/provider/pin", authorize(), PinInvestorProviderOwnerSchema, PinInvestorProviderOwner)
router.post("/provider/request/list", authorize(), ListInvestorProviderRequestOwnerSchema, ListInvestorProviderRequestOwner)

export default router