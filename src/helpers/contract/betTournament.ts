import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsBetting } from "../web3"

const createBettingTournament = (
  roundId: string,
  endTime: number,
  entityIds: Array<string>,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _createBettingTournament = contractsBetting
        .methods
        .createBettingTournament(roundId, +endTime.toFixed(0), entityIds)
      const res: any = await sendTransaction(_createBettingTournament, process.env.BETTING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const setTournamentWinner = (
  roundId: string,
  entityIds: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _setTournamentWinner = contractsBetting
        .methods
        .setTournamentWinner(roundId, entityIds)
      const res: any = await sendTransaction(_setTournamentWinner, process.env.BETTING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getUserTournamentClaimableReward = (
  roundId: string,
  userAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getUserTournamentClaimableReward = contractsBetting
        .methods
        .getUserTournamentClaimableReward(roundId, userAddress)
      const res = getTransactions(_getUserTournamentClaimableReward, process.env.BETTING_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const getTournamentInfo = (
  tournamentId: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getTournamentInfo = contractsBetting
        .methods
        .getTournamentInfo(tournamentId)
      const res = getTransactions(_getTournamentInfo, process.env.BETTING_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  createBettingTournament,
  setTournamentWinner,
  getUserTournamentClaimableReward,
  getTournamentInfo
}