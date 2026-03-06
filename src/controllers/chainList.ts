import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import { VALIDATE_SPECIAL } from "../consts/validate"
import {
  getChainListDetail as getChainListDetailService,
  listChainList as listChainListService
} from "../services/chainList"

const GetChainListDetail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const chainId = req.params.chainId
  getChainListDetailService({ chainId })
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

const ListChainListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    sort: Joi.string().required().required().regex(VALIDATE_SPECIAL, { invert: true }),
    networkName: Joi.string().empty("").regex(VALIDATE_SPECIAL, { invert: true }),
  })
  validateRequest(req, next, schema)
}

const ListChainList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    sort,
    networkName,
  } = req.body
  listChainListService({
    page,
    limit,
    sort,
    networkName,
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
  GetChainListDetail,
  ListChainListSchema,
  ListChainList
}