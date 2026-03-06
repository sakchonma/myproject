import express from "express"
import {
  ListClaimKYC,
  ListClaimKYCSchema,
  DetailClaimKYC,
  UpdateClaimKYCSchema,
  UpdateClaimKYC
} from "../../../controllers/admin/claim/kyc"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/list", authorizeAdmin(), ListClaimKYCSchema, ListClaimKYC)
router.get("/detail/:id", authorizeAdmin(), DetailClaimKYC)
router.put("/status/update", authorizeAdmin(), UpdateClaimKYCSchema, UpdateClaimKYC)

export default router