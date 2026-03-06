import express from "express"
import {
  UpdateContractTournamentSchema,
  UpdateContractTournament,
  AdminFeesWithdraw
} from "../../controllers/admin/tournament"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
const router = express.Router()

router.put("/contract/update", authorizeAdmin(), UpdateContractTournamentSchema, UpdateContractTournament)
router.post("/feeswithdraw", authorizeAdmin(), AdminFeesWithdraw)

export default router
