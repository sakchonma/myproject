import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsTournamentService, contractsGetTournamentCreated } from "../web3"
import Web3 from "web3";

const createTournament = (
  tournamentId: string,
  address: string,
  reward: Array<number>,
  fees: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fee = Web3.utils.toWei(fees.toString(), 'ether')
      const newReward = reward.map(amt => {
        return Web3.utils.toWei(amt.toString(), 'ether')
      })
      const _createTournament = contractsTournamentService
        .methods
        .createTournament(tournamentId.toString(), address, newReward, fee)
      const res: any = await sendTransaction(_createTournament, process.env.TOURNAMENT_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const cancleTournamentContract = (
  tournamentId: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _cancelTournament = contractsTournamentService
        .methods
        .cancelTournament(tournamentId.toString())
      const res: any = await sendTransaction(_cancelTournament, process.env.TOURNAMENT_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}
const updateTournamentRank = (
  tournamentId: string,
  rankWinner: Array<String>,
) => {
  return new Promise(async (resolve, reject) => {
    try {

      const _updateTournamentRank = contractsTournamentService
        .methods
        .updateTournamentRank(tournamentId, rankWinner)
      const res: any = await sendTransaction(_updateTournamentRank, process.env.TOURNAMENT_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  createTournament,
  updateTournamentRank,
  cancleTournamentContract
}
