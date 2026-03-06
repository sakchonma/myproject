import express from "express"
import authorizeAdmin from "../../../middlewares/authorizeAdmin"
import {
  ListReportBlogSchema,
  ListReportBlog,
  EventBlogToContract,
  UpdateDonateFeeRateSchema,
  UpdateDonateFeeRate,
  UpdatePayFeeRateSchema,
  UpdatePayFeeRate,
  GetDonateFeeRate,
  GetPayFeeRate
} from "../../../controllers/admin/blog/blog"

const router = express.Router()
router.post("/listreport", authorizeAdmin(), ListReportBlogSchema, ListReportBlog)
router.post("/create/event-to-contract", authorizeAdmin(), EventBlogToContract)
router.post("/update/donate-fee-rate", authorizeAdmin(), UpdateDonateFeeRateSchema, UpdateDonateFeeRate)
router.post("/update/pay-fee-rate", authorizeAdmin(), UpdatePayFeeRateSchema, UpdatePayFeeRate)
router.get("/donate-fee-rate", authorizeAdmin(), GetDonateFeeRate)
router.get("/payfeerate", authorizeAdmin(), GetPayFeeRate)
export default router
