import {
  IUpdateContractTournament,
} from "../../types/tournament"
import {
  TournamentDetail as tournamentDetailModel,
} from '../../models/tournamentDetail'
import ProfileModel from "../../models/profile"
import {
  adminFeesWithdrawContract,
} from '../../helpers/contract/tournamentServiceV2'
import {
  validateTournamentError,
} from '../../helpers/validateFunctionError'
import {
  CONTRACT_TOURNAMENT
} from "../../consts/tournament"

const updateContractTournament = async (data: IUpdateContractTournament) => {
  try {

    const updateTournament = await tournamentDetailModel.updateMany(
      {}, {
      contractTournament: data.contractTournament,
      contractBetting: data.contractBetting
    }).lean()

    return {
      data: updateTournament
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const adminFeesWithdraw = async () => {
  try {
    if (process.env.TOURNAMENT_V2_ADDRESS !== '') {
      const adminFeesWithdrawResult: any = await adminFeesWithdrawContract()
      if (adminFeesWithdrawResult) {
        if (adminFeesWithdrawResult.status !== true) {
          await validateTournamentError(adminFeesWithdrawResult.message, CONTRACT_TOURNAMENT)
        }
      } else {
        throw `Smart contract ERROR!!`
      }
      return {
        data: 'Withdraw Success'
      }
    } else {
      return {
        data: 'Withdraw Fail'
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  updateContractTournament,
  adminFeesWithdraw
}