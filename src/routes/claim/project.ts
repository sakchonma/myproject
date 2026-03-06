import express from "express"
import authorize from "../../middlewares/authorize"
import {
  CreateKYCSchema,
  CreateKYC,
  ClaimProjectSchema,
  ClaimProject,
  VerifyProject,
  SendMailVerify,
  SendMailVerifySchema
} from "../../controllers/claim/project"

const router = express.Router()
router.post("/kyc/create", authorize(), CreateKYCSchema, CreateKYC)
router.post("/address", authorize(), ClaimProjectSchema, ClaimProject)
router.get("/verify/:projectId", authorize(), VerifyProject)
router.post("/sendmail/verify", authorize(), SendMailVerifySchema, SendMailVerify)

export default router