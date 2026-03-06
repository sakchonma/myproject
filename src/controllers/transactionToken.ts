import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import {
  listTransactionToken as listTransactionTokenService,
} from "../services/transactionToken"
import {
  GLOBAL_MESSAGES
} from "../consts/globalMessages"
import {
  loggerErrorApi
} from '../middlewares/log'

const ListTransactionTokenSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    projectId: Joi.string(),
    projectTempId: Joi.string(),
    day: Joi.number().required(),
  })

  validateRequest(req, next, schema)
}

const ListTransactionToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    projectId,
    projectTempId,
    day
  } = req.body
  listTransactionTokenService({
    projectId,
    projectTempId,
    day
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
  ListTransactionTokenSchema,
  ListTransactionToken,
}