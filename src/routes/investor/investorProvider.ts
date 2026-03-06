import express from "express"
import authorize from "../../middlewares/authorize"
import checkAuthorize from "../../middlewares/checkAuthorize"
import {
  CreateInvestorProviderSchema,
  CreateInvestorProvider,
  UpdateInvestorProviderSchema,
  UpdateInvestorProvider,
  ListInvestorProviderSchema,
  ListInvestorProvider,
  DetailInvestorProviderSchema,
  DetailInvestorProvider,
  ListAllInvestorProviderEventByProjectSchema,
  ListAllInvestorProviderEventByProject,
  ListInvestorProviderByKey
} from "../../controllers/investor/investorProvider"
const router = express.Router()

router.post("/create", authorize(), CreateInvestorProviderSchema, CreateInvestorProvider)
router.put("/update", authorize(), UpdateInvestorProviderSchema, UpdateInvestorProvider)
router.post("/list", checkAuthorize, ListInvestorProviderSchema, ListInvestorProvider)
router.post("/detail", DetailInvestorProviderSchema, DetailInvestorProvider)
router.post("/event/list", authorize(), ListAllInvestorProviderEventByProjectSchema, ListAllInvestorProviderEventByProject)
router.get("/list/:key", ListInvestorProviderByKey)

export default router
