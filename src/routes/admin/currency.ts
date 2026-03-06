import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreateCurrencySchema,
  CreateCurrency,
  ListCurrencySchema,
  ListCurrency,
  UpdateCurrency,
  UpdateCurrencySchema,
  DeleteCurrency
} from "../../controllers/admin/currency"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateCurrencySchema, CreateCurrency)
router.post("/list", authorizeAdmin(), ListCurrencySchema, ListCurrency)
router.put("/update", authorizeAdmin(), UpdateCurrencySchema, UpdateCurrency)
router.delete("/delete/:id", authorizeAdmin(), DeleteCurrency)

export default router