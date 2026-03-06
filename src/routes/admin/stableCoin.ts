import express from "express"
import {
  CreateStableCoinSchema,
  CreateStableCoin,
  UpdateStableCoinSchema,
  UpdateStableCoin,
  ListStableCoinSchema,
  ListStableCoin,
  DeleteStableCoin,
  AddStableCoin,
  UpdateStatusStableCoinSchema,
  UpdateStatusStableCoin
} from "../../controllers/admin/stableCoin"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateStableCoinSchema, CreateStableCoin)
router.put("/update", authorizeAdmin(), UpdateStableCoinSchema, UpdateStableCoin)
router.post("/list", authorizeAdmin(), ListStableCoinSchema, ListStableCoin)
router.delete("/delete/:stableCoinId", authorizeAdmin(), DeleteStableCoin)
router.post("/add/stablecoin", authorizeAdmin(), AddStableCoin)
router.post("/status/update", authorizeAdmin(), UpdateStatusStableCoinSchema, UpdateStatusStableCoin)

export default router