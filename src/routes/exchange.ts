import express from "express"
import {
  testSymbol,
  CreateExchangeSchema,
  CreateExchange,
  UpdateExchangeSchema,
  UpdateExchange,
  ListSymbol,
  graphSymbol,
  GetGraphProduct,
  GetGraphProductSchema,
  TestSavePrice
} from "../controllers/exchange"
import authorize from "../middlewares/authorize"

const router = express.Router()
router.get("/testsymbol", testSymbol)
router.get("/graphsymbol", graphSymbol)
router.get("/list", ListSymbol)
router.post("/graphproduct", GetGraphProductSchema, GetGraphProduct)
router.post("/create", authorize(), CreateExchangeSchema, CreateExchange)
router.post("/update", authorize(), UpdateExchangeSchema, UpdateExchange)
router.post("/testsaveprice", TestSavePrice)

export default router