import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  updateContractTournament as updateContractTournamentService,
  adminFeesWithdraw as adminFeesWithdrawService,
} from "../../services/admin/tournament"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'

const UpdateContractTournamentSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    contractBetting: Joi.string().required(),
    contractTournament: Joi.string().required(),
  })

  validateRequest(req, next, schema)
}

const UpdateContractTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    contractBetting,
    contractTournament
  } = req.body

  updateContractTournamentService({
    contractBetting,
    contractTournament
  }).then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}

const AdminFeesWithdraw = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  adminFeesWithdrawService().then((result) => {
    if (result) {
      return res
        .status(200)
        .json({
          status: true,
          ...result,
        })
    } else {
      return res
        .status(200)
        .json({
          status: false,
          message: GLOBAL_MESSAGES.TRY_AGAIN
        })
    }
  })
    .catch((error: any) => {
      loggerErrorApi(res, 200, error)
      return res.status(200)
        .json({
          status: false,
          message: error
        })
    })
}


export {
  UpdateContractTournament,
  UpdateContractTournamentSchema,
  AdminFeesWithdraw
}