import { NextFunction, Request, Response } from "express"
import { GLOBAL_MESSAGES } from "../consts/globalMessages"
import { loggerErrorApi } from "../middlewares/log"
import {
  getTagActive as getTagActiveService,
  litTopTagBlog as litTopTagBlogService
} from "../services/tag"
import Joi from "joi"
import validateRequest from "../middlewares/validateRequest"

const GetTagListSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().empty(""),
    sort: Joi.string().empty(""),
  })
  validateRequest(req, next, schema)
}

const GetTagList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    name,
    sort
  } = req.body
  getTagActiveService({ name, sort }).then((result) => {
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

const GetListTopTagSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    limit: Joi.number().required()
  })
  validateRequest(req, next, schema)
}

const GetListTopTag = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  litTopTagBlogService({ ...req.body }).then((result) => {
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
  GetTagList,
  GetTagListSchema,
  GetListTopTagSchema,
  GetListTopTag
}