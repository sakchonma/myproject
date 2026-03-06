import express from "express"
import authorize from "../middlewares/authorize"
import {
  CreatePermissionSchema,
  CreatePermission,
  DeletePermissionSchema,
  DeletePermission,
  ListPermissionForOwnerSchema,
  ListPermissionForOwner,
  ListPermissionForRepresentativeSchema,
  ListPermissionForRepresentative,
  DetailPermissionSchema,
  DetailPermission,
  UpdateStatusPermissionSchema,
  UpdateStatusPermission,
  UpdatePermissionSchema,
  UpdatePermission,
  GetAllFeaturePermission,
  DeleteMyPermissionSchema,
  DeleteMyPermission,
  ListPermissionForRepresentativeAcceptedSchema,
  ListPermissionForRepresentativeAccepted,
  GetPermissionFeature,
  ListPermissionReportSchema,
  ListPermissionReport
} from "../controllers/permission"

const router = express.Router()
router.post("/create", authorize(), CreatePermissionSchema, CreatePermission)
router.delete("/delete", authorize(), DeletePermissionSchema, DeletePermission)
router.post("/owner/list", authorize(), ListPermissionForOwnerSchema, ListPermissionForOwner)
router.post("/representative/list", authorize(), ListPermissionForRepresentativeSchema, ListPermissionForRepresentative)
router.post("/detail", authorize(), DetailPermissionSchema, DetailPermission)
router.put("/updatestatus", authorize(), UpdateStatusPermissionSchema, UpdateStatusPermission)
router.put("/update", authorize(), UpdatePermissionSchema, UpdatePermission)
router.get("/allfeature", GetAllFeaturePermission)
router.delete("/mypermission/delete", authorize(), DeleteMyPermissionSchema, DeleteMyPermission)
router.post("/representative/accepted/list", authorize(), ListPermissionForRepresentativeAcceptedSchema, ListPermissionForRepresentativeAccepted)
router.get("/feature", GetPermissionFeature)
router.post("/report", authorize(), ListPermissionReportSchema, ListPermissionReport)

export default router