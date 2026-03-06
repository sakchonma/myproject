import express from "express"
import authorizeAdmin from "../../middlewares/authorizeAdmin"
import {
  CreateBetTourSchema,
  CreateBetTour,
  UpdateBetTourSchema,
  UpdateBetTour,
  ListBetTourSchema,
  ListBetTour,
  SetTeamWinSchema,
  SetTeamWin,
  UpdateStatusBetTournamentSchema,
  UpdateStatusBetTournament
} from "../../controllers/admin/betTounament"

const router = express.Router()
router.post("/create", authorizeAdmin(), CreateBetTourSchema, CreateBetTour)
router.put("/update", authorizeAdmin(), UpdateBetTourSchema, UpdateBetTour)
router.post("/list", authorizeAdmin(), ListBetTourSchema, ListBetTour)
router.post("/setteamwin", authorizeAdmin(), SetTeamWinSchema, SetTeamWin)
router.put("/active-status", authorizeAdmin(), UpdateStatusBetTournamentSchema, UpdateStatusBetTournament)

export default router
