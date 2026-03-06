import express from "express"
import {
  CreateChainListSchema,
  CreateChainList,
  UpdateChainListSchema,
  UpdateChainList,
  ListChainListSchema,
  ListChainList,
  DeleteChainList,
  GetChainList
} from "../../controllers/admin/chainList"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateChainListSchema, CreateChainList)
router.get("/:chainId", authorizeAdmin(), GetChainList)
router.put("/update", authorizeAdmin(), UpdateChainListSchema, UpdateChainList)
router.post("/list", authorizeAdmin(), ListChainListSchema, ListChainList)
router.delete("/delete/:chainListId", authorizeAdmin(), DeleteChainList)

export default router