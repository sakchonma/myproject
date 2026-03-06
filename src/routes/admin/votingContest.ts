import express from "express"
import {
  ListVotingContestSchema,
  ListVotingContest,
  DetailVotingContest,
  PullProjectVotingContestSchema,
  PullProjectVotingContest,
  UpdateVotingContestSchema,
  UpdateVotingContest,
  VotingContestSchema,
  VotingContest,
  CreateVotingContestByDate,
  CreateVotingContestByDateSchema,
  CreateVotingContestPackageSchema,
  CreateVotingContestPackage
} from "../../controllers/admin/votingContest"
import authorizeAdmin from "../../middlewares/authorizeAdmin"

const router = express.Router()
router.post("/list", authorizeAdmin(), ListVotingContestSchema, ListVotingContest)
router.get("/detail/:id", authorizeAdmin(), DetailVotingContest)
router.put("/pull", authorizeAdmin(), PullProjectVotingContestSchema, PullProjectVotingContest)
router.put("/update", authorizeAdmin(), UpdateVotingContestSchema, UpdateVotingContest)
router.post("/create", authorizeAdmin(), VotingContestSchema, VotingContest)
router.post("/create/bydate", authorizeAdmin(), CreateVotingContestByDateSchema, CreateVotingContestByDate)
router.post("/package/create", authorizeAdmin(), CreateVotingContestPackageSchema, CreateVotingContestPackage)

export default router