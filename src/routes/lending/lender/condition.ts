import express from "express"
import {
  CreateConditionSchema,
  CreateCondition,
  UpdateConditionSchema,
  UpdateCondition,
  DeleteCondition,
  ListConditionSchema,
  ListCondition,
  DetailCondition,
  UpdatePublishConditionSchema,
  UpdatePublishCondition
} from "../../../controllers/lending/lender/condition"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/create", authorize(), CreateConditionSchema, CreateCondition)
router.put("/update", authorize(), UpdateConditionSchema, UpdateCondition)
router.delete("/delete/:condition", authorize(), DeleteCondition)
router.post("/list", authorize(), ListConditionSchema, ListCondition)
router.get("/:condition", authorize(), DetailCondition)
router.put("/active", authorize(), UpdatePublishConditionSchema, UpdatePublishCondition)

export default router
