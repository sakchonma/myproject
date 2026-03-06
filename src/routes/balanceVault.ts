
import express from "express"
import authorize from "../middlewares/authorize"
import {
  GetVault,
} from "../controllers/balanceVault"

const router = express.Router()
router.get("/vault/:address", authorize(), GetVault)

export default router