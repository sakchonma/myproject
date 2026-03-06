import express from "express"
import {
  ListEventSchema,
  ListEvent,
} from "../controllers/event"
import authorize from "../middlewares/authorize"

const router = express.Router()
router.post("/list", authorize(), ListEventSchema, ListEvent)
export default router