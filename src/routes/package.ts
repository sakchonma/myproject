import express from "express"
import authorize from "../middlewares/authorize"
import {
  GetPackage,
  GetPackageOwnerSchema,
  GetPackageOwner,
} from "../controllers/package"

const router = express.Router()
router.get("/list", GetPackage)
router.post("/owner/list", authorize(), GetPackageOwnerSchema, GetPackageOwner)

export default router