import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import {
  getFeeDetail as getFeeDetailService
} from "../services/fee"

const GetFeeDetailSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().required(),
    subService: Joi.string().required(),
    currency: Joi.string().optional()
  })
  validateRequest(req, next, schema)
}

const GetFeeDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature,
    subService,
    currency
  } = req.body
  getFeeDetailService({
    feature,
    subService,
    currency
  })
    .then((result) => {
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
  GetFeeDetail,
  GetFeeDetailSchema
}