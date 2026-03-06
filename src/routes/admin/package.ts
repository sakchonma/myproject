import express from "express"
import {
  CreatePackage,
  CreatePackageSchema,
  DeletePackage,
  DeletePackageSchema,
  GetPackageList,
  UpdatePackage,
  UpdatePackageSchema,
  UpdateStatusPackage,
  UpdateStatusPackageSchema,
  GetPackageListSchema
} from "../../controllers/admin/package"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreatePackageSchema, CreatePackage)
router.put("/update", authorizeAdmin(), UpdatePackageSchema, UpdatePackage)
router.delete("/delete", authorizeAdmin(), DeletePackageSchema, DeletePackage)
router.post("/list", authorizeAdmin(), GetPackageListSchema, GetPackageList)
router.put("/active-status", authorizeAdmin(), UpdateStatusPackageSchema, UpdateStatusPackage)

export default router