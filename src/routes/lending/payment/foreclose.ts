import express from "express"
import {
  ForecloseSchema,
  Foreclose,
} from "../../../controllers/lending/payment/foreclose"
import authorize from "../../../middlewares/authorize"

const router = express.Router()

router.post("/", authorize(), ForecloseSchema, Foreclose)

export default router
