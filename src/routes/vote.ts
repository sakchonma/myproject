import express from "express"
import authorize from "../middlewares/authorize"
import {
  CreateVote,
  CreateVoteSchema,
  GetVoteAnalytics,
  ListUser,
  ListUserSchema
} from "../controllers/vote"

const router = express.Router()
router.post("/create", authorize(), CreateVoteSchema, CreateVote)
router.get("/analytics/:projectId", GetVoteAnalytics)
router.post("/list/user", ListUserSchema, ListUser)

export default router