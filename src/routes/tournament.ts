import express from "express"
import {
  CreateTournamentSchema,
  CreateTournament,
  UpdateTournamentSchema,
  UpdateTournament,
  ListOwnerTournamentSchema,
  ListOwnerTournament,
  ListTournamentSchema,
  ListTournament,
  AddParticipantSchema,
  AddParticipant,
  DeleteParticipantSchema,
  DeleteParticipant,
  StartTournamentSchema,
  StartTournament,
  ListParticipantSchema,
  ListParticipant,
  DetailTournamentSchema,
  DetailTournament,
  SetStageWinSchema,
  SetStageWin,
  ListWinTournamentSchema,
  ListWinTournament,
  PayRewardTournamentSchema,
  PayRewardTournament,
  CancelTournamentSchema,
  CancelTournament,
  ChooseTeamTournamentSchema,
  ChooseTeamTournament,
  GetListRewardTournamentSchema,
  GetListRewardTournament,
  WithdrawRewardTournamentSchema,
  WithdrawRewardTournament,
  CloseBetTournamentSchema,
  CloseBetTournament,
  SetCurrentRoundSchema,
  SetCurrentRound,
  CheckRegisterSchema,
  CheckRegister,
  GetStageByRoundSchema,
  GetStageByRound,
  GetTableSchema,
  GetTable, GetStage
} from "../controllers/tournament"
import authorize from "../middlewares/authorize"
import checkAuthorize from "../middlewares/checkAuthorize"
const router = express.Router()

router.post("/create", authorize(), CreateTournamentSchema, CreateTournament)
router.put("/update", authorize(), UpdateTournamentSchema, UpdateTournament)
router.post("/listowner", authorize(), ListOwnerTournamentSchema, ListOwnerTournament)
router.post("/list", ListTournamentSchema, ListTournament)
router.put("/start", authorize(), StartTournamentSchema, StartTournament)
router.put("/cancel", authorize(), CancelTournamentSchema, CancelTournament)

router.post("/participant/list", ListParticipantSchema, ListParticipant)
router.post("/participant/add", authorize(), AddParticipantSchema, AddParticipant)
router.delete("/participant/delete", authorize(), DeleteParticipantSchema, DeleteParticipant)

router.post("/detail", checkAuthorize, DetailTournamentSchema, DetailTournament)

router.put("/setwinstage", authorize(), SetStageWinSchema, SetStageWin)
router.post("/list/teamwin", authorize(), ListWinTournamentSchema, ListWinTournament)
router.put("/setcurrentround", authorize(), SetCurrentRoundSchema, SetCurrentRound)

router.post("/payreward", authorize(), PayRewardTournamentSchema, PayRewardTournament)

router.post("/chooseteam", authorize(), ChooseTeamTournamentSchema, ChooseTeamTournament)

router.post("/list/reward", authorize(), GetListRewardTournamentSchema, GetListRewardTournament)
router.post("/withdrawreward", authorize(), WithdrawRewardTournamentSchema, WithdrawRewardTournament)
router.post("/closebet", authorize(), CloseBetTournamentSchema, CloseBetTournament)

router.post("/checkregister", authorize(), CheckRegisterSchema, CheckRegister)

router.post("/stage/pointscored", GetStageByRoundSchema, GetStageByRound)
router.post("/table/pointscored", GetTableSchema, GetTable)
router.get("/pointscored/getstage/:tournamentId", GetStage)

export default router
