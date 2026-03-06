import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsTournamentService, contractsTournamentServiceV2 } from "../web3"
import Web3 from "web3";

const createTournament = (
  tournamentId: string,
  address: string,
  rewardTokenAddress: string,
  reward: Array<number>,
  fees: number,
  contractTournament: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fee = Web3.utils.toWei(fees.toString(), 'ether')
      const newReward = reward.map(amt => {
        return Web3.utils.toWei(amt.toString(), 'ether')
      })
      let _createTournament = null
      let tournamentAddress = null
      switch (contractTournament) {
        case "TournamentService":
          _createTournament = contractsTournamentService
            .methods
            .createTournament(tournamentId.toString(), address, newReward, fee)
          tournamentAddress = process.env.TOURNAMENT_ADDRESS
          break;
        case "TournamentServiceV2":
          _createTournament = contractsTournamentServiceV2
            .methods
            .createTournament(tournamentId.toString(), address, rewardTokenAddress, newReward, fee)

          tournamentAddress = process.env.TOURNAMENT_V2_ADDRESS
          break;
        default:
          _createTournament = contractsTournamentService
            .methods
            .createTournament(tournamentId.toString(), address, newReward, fee)

          tournamentAddress = process.env.TOURNAMENT_ADDRESS
          break;
      }
      const res: any = await sendTransaction(_createTournament, tournamentAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const cancleTournamentContract = (
  tournamentId: string,
  contractTournament: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let _cancelTournament = null
      let tournamentAddress = null
      switch (contractTournament) {
        case "TournamentService":
          _cancelTournament = contractsTournamentService
            .methods
            .cancelTournament(tournamentId.toString())

          tournamentAddress = process.env.TOURNAMENT_ADDRESS
          break;
        case "TournamentServiceV2":
          _cancelTournament = contractsTournamentServiceV2
            .methods
            .cancelTournament(tournamentId.toString())

          tournamentAddress = process.env.TOURNAMENT_V2_ADDRESS
          break;
        default:
          _cancelTournament = contractsTournamentService
            .methods
            .cancelTournament(tournamentId.toString())

          tournamentAddress = process.env.TOURNAMENT_ADDRESS
          break;
      }
      const res: any = await sendTransaction(_cancelTournament, tournamentAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const updateTournamentRank = (
  tournamentId: string,
  rankWinner: Array<String>,
  contractTournament: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let _updateTournamentRank = null
      let tournamentAddress = null
      switch (contractTournament) {
        case "TournamentService":
          _updateTournamentRank = contractsTournamentService
            .methods
            .updateTournamentRank(tournamentId, rankWinner)

          tournamentAddress = process.env.TOURNAMENT_ADDRESS
          break;
        case "TournamentServiceV2":
          _updateTournamentRank = contractsTournamentServiceV2
            .methods
            .updateTournamentRank(tournamentId, rankWinner)

          tournamentAddress = process.env.TOURNAMENT_V2_ADDRESS
          break;
        default:
          _updateTournamentRank = contractsTournamentService
            .methods
            .updateTournamentRank(tournamentId, rankWinner)

          tournamentAddress = process.env.TOURNAMENT_ADDRESS
          break;
      }
      const res: any = await sendTransaction(_updateTournamentRank, tournamentAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const adminFeesWithdrawContract = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _adminFeesWithdraw = contractsTournamentServiceV2
        .methods
        .adminFeesWithdraw()
      const res: any = await sendTransaction(_adminFeesWithdraw, process.env.TOURNAMENT_V2_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  createTournament,
  updateTournamentRank,
  cancleTournamentContract,
  adminFeesWithdrawContract
}
