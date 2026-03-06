import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreateChainSchema,
  CreateChain,
  ListChainSchema,
  ListChain,
  SetActiveChainSchema,
  SetActiveChain
} from "../../controllers/admin/chain"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateChainSchema, CreateChain)
router.post("/list", authorizeAdmin(), ListChainSchema, ListChain)
router.put("/active", authorizeAdmin(), SetActiveChainSchema, SetActiveChain)

export default router