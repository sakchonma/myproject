import express from "express"
import {
  TournamentDetail,
  ListParticipant,
  DeleteParticipantSchema,
  DeleteParticipant,
  ConfirmParticipantSchema,
  ConfirmParticipant,
  SetScoreFreeForAllSchema,
  SetScoreFreeForAll
} from "../../controllers/openapi/tournament"

const router = express.Router()

router.get("/tournamentdetail", TournamentDetail)
router.get("/listparticipant", ListParticipant)
router.delete("/deleteparticipant", DeleteParticipantSchema, DeleteParticipant)
router.post("/confirmparticipant", ConfirmParticipantSchema, ConfirmParticipant)
router.post("/setscore", SetScoreFreeForAllSchema, SetScoreFreeForAll)

export default router