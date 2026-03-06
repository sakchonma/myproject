import { NextFunction, Request, Response } from "express"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import {
  listPointHistory as listPointHistoryService,
} from "../services/point"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"

const ListPointHistorySchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    search: Joi.string().empty(""),
    page: Joi.number().required(),
    limit: Joi.number().required(),
  })
  validateRequest(req, next, schema)
}

const ListPointHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    search,
    page,
    limit
  } = req.body
  const {
    user
  }: any = req
  const userId = user._id ? user._id : null
  listPointHistoryService({
    userId,
    search,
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
  ListPointHistorySchema,
  ListPointHistory,
}