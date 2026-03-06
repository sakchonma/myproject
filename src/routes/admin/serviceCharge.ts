import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreateServiceChargeSchema,
  CreateServiceCharge,
  UpdateServiceChargeSchema,
  UpdateServiceCharge,
  UpdateActiveServiceCharge,
  UpdateActiveServiceChargeSchema,
  ListServiceChargeSchema,
  ListServiceCharge
} from "../../controllers/admin/serviceCharge"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateServiceChargeSchema, CreateServiceCharge)
router.put("/update", authorizeAdmin(), UpdateServiceChargeSchema, UpdateServiceCharge)
router.put("/active", authorizeAdmin(), UpdateActiveServiceChargeSchema, UpdateActiveServiceCharge)
router.post("/list", authorizeAdmin(), ListServiceChargeSchema, ListServiceCharge)

export default router