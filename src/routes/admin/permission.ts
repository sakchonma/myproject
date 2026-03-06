import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreatePermissionFeature,
  CreatePermissionFeatureSchema,
  DeletePermissionFeature,
  GetPermissionFeature,
  GetPermissionFeatureSchema,
  UpdatePermissionFeature,
  UpdatePermissionFeatureSchema,
  SetActivePermissionFeatureSchema,
  SetActivePermissionFeature
} from "../../controllers/admin/permission"

const router = express.Router()
router.post("/feature/create", authorizeAdmin(), CreatePermissionFeatureSchema, CreatePermissionFeature)
router.put("/feature/update", authorizeAdmin(), UpdatePermissionFeatureSchema, UpdatePermissionFeature)
router.post("/feature/list", authorizeAdmin(), GetPermissionFeatureSchema, GetPermissionFeature)
router.delete("/feature/delete/:id", authorizeAdmin(), DeletePermissionFeature )
router.put("/feature/setactive", authorizeAdmin(), SetActivePermissionFeatureSchema, SetActivePermissionFeature)

export default router
