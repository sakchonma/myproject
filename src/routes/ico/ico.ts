import express from "express"
import authorize from "../../middlewares/authorize"
import checkAuthorize from "../../middlewares/checkAuthorize"
import {
  DetailIcoSchema,
  DetailIco,
  ListIcoSchema,
  ListIco,
  IcoTransaction,
  IcoTransactionSchema,
  GetMyListIcoSchema,
  GetMyListIco,
  GetMyDetailIco,
  ListEndPaidIcoSchema,
  ListEndPaidIco,
  GetSumEndPaidIco,
  RefundIcoSchema,
  RefundIco
} from "../../controllers/ico/ico"

const router = express.Router()
router.post("/detail", checkAuthorize, DetailIcoSchema, DetailIco)
router.post("/list", ListIcoSchema, ListIco)
router.post("/transaction", authorize(), IcoTransactionSchema, IcoTransaction)
router.post("/mylist", authorize(), GetMyListIcoSchema, GetMyListIco)
router.get("/mydetail/:ico", authorize(), GetMyDetailIco)
router.post("/list/endpaid", ListEndPaidIcoSchema, ListEndPaidIco)
router.get("/endpaid/summary", GetSumEndPaidIco)
router.put("/refund", authorize(), RefundIcoSchema, RefundIco)

export default router
