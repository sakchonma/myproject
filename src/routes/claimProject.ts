import express from "express"
import {
    ClaimProject, 
    ClaimProjectSchema
} from "../controllers/claimProject"
import authorize from "../middlewares/authorize"
const router = express.Router()

router.post("/project", authorize(), ClaimProjectSchema, ClaimProject)
export default router