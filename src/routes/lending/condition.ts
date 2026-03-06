import express from "express"
import {
  ListConditionSchema,
  ListCondition
} from "../../controllers/lending/agreement"

import {
  DetailCondition
} from "../../controllers/lending/condition"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/list", ListConditionSchema, ListCondition)
router.get("/:condition", DetailCondition)

export default router
