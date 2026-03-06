import express from "express"
import {
    GetChainListDetail,
    ListChainListSchema,
    ListChainList
} from "../controllers/chainList"

const router = express.Router()
router.get("/:chainId", GetChainListDetail)
router.post("/list", ListChainListSchema, ListChainList)

export default router