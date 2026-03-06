import { NextFunction, Request, Response } from "express"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import {
  claimProject as claimProjectService
} from "../services/claimProject"

const ClaimProjectSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    key: Joi.string().required(),
    nameToken: Joi.string().required(),
  })
  validateRequest(req, next, schema)
}

const ClaimProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    key,
    nameToken
  } = req.body
  const {
    user
  }: any = req
  const address = user.address ? user.address : ""
  claimProjectService({
    address,
    key,
    nameToken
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
  ClaimProjectSchema,
  ClaimProject
}