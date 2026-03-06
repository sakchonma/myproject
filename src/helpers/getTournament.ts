import BetChooseModel from "../models/betChooseTeam"
import BetTeamModel from "../models/betTeam"
import BetTourModel from "../models/betTournament"
import {
  createBettingTournament,
} from "../helpers/contract/betTournament"
import {
} from "../types/betTournament"
import { validateBetting } from "../helpers/validateFunctionError"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

export const createContractTournamentBet = async (tournamentId: String) => {
  try {
    // await createBettingTournament(
    //   roundId: "",
    //   entityIds: ["",""],
    // )

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
