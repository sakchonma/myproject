import express from "express"
import {
  SendEmailClaim,
  SendEmailClaimSchema
} from "../../controllers/admin/claimProject"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/send-email", authorizeAdmin(), SendEmailClaimSchema, SendEmailClaim)

export default router