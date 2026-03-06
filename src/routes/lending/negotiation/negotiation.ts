import express from "express"
import {
  CreateNegotiationSchema,
  CreateNegotiation,
  AcceptOfferNegotiationSchema,
  AcceptOfferNegotiation,
  RejectOfferNegotiationSchema,
  RejectOfferNegotiation,
  ListNegotiationSchema,
  ListNegotiation
} from "../../../controllers/lending/negotiation/negotiation"
import authorize from "../../../middlewares/authorize"
import checkAuthorize from "../../../middlewares/checkAuthorize"

const router = express.Router()

router.post("/create", authorize(), CreateNegotiationSchema, CreateNegotiation)
router.post("/accept", authorize(), AcceptOfferNegotiationSchema, AcceptOfferNegotiation)
router.post("/reject", authorize(), RejectOfferNegotiationSchema, RejectOfferNegotiation)
router.post("/list", authorize(), ListNegotiationSchema, ListNegotiation)

export default router
