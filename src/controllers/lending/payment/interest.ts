import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  payInterest as payInterestService
} from "../../../services/lending/payment/interest"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const PayInterestSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    agreement: Joi.string().required(),
    isLastPayment: Joi.boolean().required(),
    paidInstallment: Joi.number().required(),
    txHash: Joi.string().required()
  })

  validateRequest(req, next, schema)
}

const PayInterest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    agreement,
    isLastPayment,
    paidInstallment,
    txHash
  } = req.body
  payInterestService({
    userId,
    agreement,
    isLastPayment,
    paidInstallment,
    txHash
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
export {
  PayInterestSchema,
  PayInterest
}