import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import {
  listEvent as listEventService,
} from "../services/event"

const ListEventSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    feature: Joi.string().required(),
    subEvent: Joi.string().empty("").allow(null),
  })
  validateRequest(req, next, schema)
}

const ListEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    feature,
    subEvent,
  } = req.body
  listEventService({
    page,
    limit,
    feature,
    subEvent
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
  ListEventSchema,
  ListEvent,
}