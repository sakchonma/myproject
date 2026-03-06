import express from "express"
import {
  AddProjectVotingContestSchema,
  AddProjectVotingContest,
  DeleteProjectVotingContestSchema,
  DeleteProjectVotingContest,
  VotingContestList,
  VotingContestListSchema,
  VotingContestListByProjectIdSchema,
  VotingContestListByProjectId,
  VotingContestByAddressSchema,
  VotingContestByAddress,
} from "../controllers/votingContest"
import authorize from "../middlewares/authorize"

const router = express.Router()
router.put("/add", authorize(), AddProjectVotingContestSchema, AddProjectVotingContest)
router.put("/cancel", authorize(), DeleteProjectVotingContestSchema, DeleteProjectVotingContest)
router.post("/list", VotingContestListSchema, VotingContestList)
router.post("/list/project", VotingContestListByProjectIdSchema, VotingContestListByProjectId)
router.post("/list/address", authorize(), VotingContestByAddressSchema, VotingContestByAddress)

export default router
