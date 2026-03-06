import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../../middlewares/validateRequest"
import {
  listHistoryAgreement as listHistoryAgreementService
} from "../../../services/lending/history/agreement"
import {
  GLOBAL_MESSAGES
} from "../../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../../middlewares/log'

const ListHistoryAgreementSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    event: Joi.string().empty(""),
    sort: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required()
  })

  validateRequest(req, next, schema)
}

const ListHistoryAgreement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    user
  }: any = req
  const userId = user._id
  const {
    search,
    sort,
    page,
    event,
    limit
  } = req.body
  listHistoryAgreementService({
    userId,
    search,
    sort,
    event,
    page,
    limit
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
  ListHistoryAgreementSchema,
  ListHistoryAgreement
}