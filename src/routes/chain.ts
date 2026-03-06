import express from "express"
import {
    ListChainSchema,
    ListChain,
    AddOnChainIdSchema,
    AddOnChainId,
    ListCurrency,
    ListChainByFeature,
    ListCurrencyByChainSchema,
    ListCurrencyByChain,
    ListCurrencyByFeatureAndChain
} from "../controllers/chain"

const router = express.Router()
router.post("/list", ListChainSchema, ListChain)
router.post("/add/onchainId", AddOnChainIdSchema, AddOnChainId)
router.get("/currency/list/:feature", ListCurrency)
router.get("/currency/list/:chainId/:featureName", ListCurrencyByFeatureAndChain)
router.get("/list/:feature", ListChainByFeature)
router.post("/list/currency", ListCurrencyByChainSchema, ListCurrencyByChain)
export default router