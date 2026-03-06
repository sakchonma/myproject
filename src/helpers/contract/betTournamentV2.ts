import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsBettingV2 } from "../web3"
import { contractsBettingV3 } from "../web3"
import { web3 } from '../../helpers/web3'

const createBettingTournament = (
  stageId: string,
  addressOwner: string,
  entityIds: Array<string>,
  contractBetting: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let _createBettingTournament = null
      let bettingTournamentAddress = null
      switch(contractBetting){
        case "BettingV2":
          _createBettingTournament = contractsBettingV2
          .methods
          .createBettingTournament(stageId, entityIds, addressOwner)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
          break;
        case "BettingV3":
          _createBettingTournament = contractsBettingV3
          .methods
          .createBettingTournament(stageId, entityIds, addressOwner)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_V3_ADDRESS
          break;
        default:
          _createBettingTournament = contractsBettingV2
          .methods
          .createBettingTournament(stageId, entityIds, addressOwner)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
          break;
      }
      const res: any = await sendTransaction(_createBettingTournament, bettingTournamentAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const closeBettingTournament = (
  stageId: string,
  contractBetting: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let _closeBettingTournament = null
      let bettingTournamentAddress = null
      switch(contractBetting){
        case "BettingV2":
          _closeBettingTournament = contractsBettingV2
          .methods
          .closeBettingTournament(stageId)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
          break;
        case "BettingV3":
          _closeBettingTournament = contractsBettingV3
          .methods
          .closeBettingTournament(stageId)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_V3_ADDRESS
          break;
        default:
          _closeBettingTournament = contractsBettingV2
          .methods
          .closeBettingTournament(stageId)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
          break;
      }
      const res: any = await sendTransaction(_closeBettingTournament, bettingTournamentAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const setTournamentWinner = (
  stageId: string,
  entityIds: string,
  contractBetting: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let _setTournamentWinner = null
      let bettingTournamentAddress = null
      switch(contractBetting){
        case "BettingV2":
          _setTournamentWinner = contractsBettingV2
          .methods
          .setTournamentWinner(stageId, entityIds)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
          break;
        case "BettingV3":
          _setTournamentWinner = contractsBettingV3
          .methods
          .setTournamentWinner(stageId, entityIds)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_V3_ADDRESS
          break;
        default:
          _setTournamentWinner = contractsBettingV2
          .methods
          .setTournamentWinner(stageId, entityIds)

          bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
          break;
      }
      const res: any = await sendTransaction(_setTournamentWinner, bettingTournamentAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getUserTournamentClaimableReward = (
  stageId: string,
  userAddress: string,
  contractBetting: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
        let _getUserTournamentClaimableReward = null
        let bettingTournamentAddress = null
        switch(contractBetting){
          case "BettingV2":
            _getUserTournamentClaimableReward = contractsBettingV2
            .methods
            .getUserTournamentClaimableReward(stageId, userAddress)

            bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
            break;
          case "BettingV3":
            _getUserTournamentClaimableReward = contractsBettingV3
            .methods
            .getUserTournamentClaimableReward(stageId, userAddress)

            bettingTournamentAddress = process.env.BETTING_TOURNAMENT_V3_ADDRESS
            break;
          default:
            _getUserTournamentClaimableReward = contractsBettingV2
            .methods
            .getUserTournamentClaimableReward(stageId, userAddress)

            bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
            break;
        }
      const res = getTransactions(_getUserTournamentClaimableReward, bettingTournamentAddress)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const batchCreateBettingTournament = (data: any, contractBetting) => {
  return new Promise(async (resolve, reject) => {
    try {
        let _batchCreateBettingTournament = null
        let bettingTournamentAddress = null
        switch(contractBetting){
          case "BettingV2":
            _batchCreateBettingTournament = contractsBettingV2
            .methods
            .batchCreateBettingTournament(data)

            bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
            break;
          case "BettingV3":
            _batchCreateBettingTournament = contractsBettingV3
            .methods
            .batchCreateBettingTournament(data)

            bettingTournamentAddress = process.env.BETTING_TOURNAMENT_V3_ADDRESS
            break;
          default:
            _batchCreateBettingTournament = contractsBettingV2
            .methods
            .batchCreateBettingTournament(data)

            bettingTournamentAddress = process.env.BETTING_TOURNAMENT_ADDRESS
            break;
        }
      const res: any = await sendTransaction(_batchCreateBettingTournament, bettingTournamentAddress)
      if (res && res.message == 'Returned error: execution reverted') {
        const decodedData = web3.eth.abi.decodeParameters(['uint256', 'string'], (res.data).slice(10))
        const returnMessage = `InvalidTournamentArr(${decodedData['0']}, ${decodedData['1']})`
        res.message = returnMessage
      }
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
  closeBettingTournament,
  batchCreateBettingTournament
}