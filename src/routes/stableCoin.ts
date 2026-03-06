import express from "express"
import {
    GetStableCoinByChain,
} from "../controllers/stableCoin"

const router = express.Router()
router.get("/:chain", GetStableCoinByChain)

export default router