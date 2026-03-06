import express from "express"
import {
  ListserviceCharge,
  GetServiceChargeSchema,
  GetServiceCharge
} from "../controllers/serviceCharge"
import authorize from "../middlewares/authorize"

const router = express.Router()
router.get("/list/:event", authorize(), ListserviceCharge)
router.post("/", authorize(), GetServiceChargeSchema, GetServiceCharge)

export default router