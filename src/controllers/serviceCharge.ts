import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import validateRequest from "../middlewares/validateRequest"
import {
  listServiceCharge as listServiceChargeService,
  getServiceCharge as getServiceChargeService
} from "../services/serviceCharge"

const ListserviceCharge = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const eventName = req.params.event
  listServiceChargeService({ eventName })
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

const GetServiceChargeSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    feature: Joi.string().required(),
    event: Joi.string().required(),
    currency: Joi.string().optional()
  })
  validateRequest(req, next, schema)
}

const GetServiceCharge = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    feature,
    event,
    currency
  } = req.body
  getServiceChargeService({
    feature,
    event,
    currency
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
  ListserviceCharge,
  GetServiceCharge,
  GetServiceChargeSchema
}