import express from "express"
import authorize from "../middlewares/authorize"
import {
  ListHistoryProjectSchema,
  ListHistoryProject,
} from "../controllers/project/projectHistory"

const router = express.Router()
router.post("/list", authorize(), ListHistoryProjectSchema, ListHistoryProject)

export default router