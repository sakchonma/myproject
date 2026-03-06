import express from "express"
import {
  CreateProfileLocationSchema,
  CreateProfileLocation,
} from "../controllers/profileLocation"
import authorize from "../middlewares/authorize"
const router = express.Router()

router.post("/create", authorize(), CreateProfileLocationSchema, CreateProfileLocation)

export default router
