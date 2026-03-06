import express from "express"
import {
  setActiveProjectSchema,
  setActiveProject,
  setActiveAllProject
} from "../../controllers/admin/project/project"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()

router.put("/active", authorizeAdmin(), setActiveProjectSchema, setActiveProject)
router.put("/active-all", authorizeAdmin(), setActiveAllProject)

export default router