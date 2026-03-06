import express from "express"
import {
  CreateStakedSchema,
  CreateStaked,
  UpdateStakedSchema,
  UpdateStaked,
  UpdateFromContractSchema,
  UpdateDepositFromContract
} from "../../controllers/admin/stakedUPO"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateStakedSchema, CreateStaked)
router.put("/update", authorizeAdmin(), UpdateStakedSchema, UpdateStaked)
router.put("/updateDeposit", authorizeAdmin(), UpdateFromContractSchema, UpdateDepositFromContract)

export default router