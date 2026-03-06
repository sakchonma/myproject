import {
  NextFunction,
  Request,
  Response
} from "express"
import Joi from "joi"
import validateRequest from "../../middlewares/validateRequest"
import {
  listFeature as listFeatureService,
  createFeature as createFeatureService,
  updateFeature as updateFeatureService
} from "../../services/admin/feature"
import {
  GLOBAL_MESSAGES
} from "../../consts/globalMessages"
import {
  loggerErrorApi
} from '../../middlewares/log'


const ListFeatureSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    sort: Joi.string().trim().empty(""),
    page: Joi.number().min(1).required(),
    limit: Joi.number().min(1).required(),
  })
  validateRequest(req, next, schema)
}

const ListFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const {
    sort,
    limit,
    page,
  } = req.body
  listFeatureService({
    sort,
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

const CreateFeatureSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    isOpenApi: Joi.boolean().empty("").allow(null)
  })
  validateRequest(req, next, schema)
}

const CreateFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const {
    name,
    isOpenApi,
  } = req.body
  createFeatureService({
    name,
    isOpenApi,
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

const UpdateFeatureSchema = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const schema = Joi.object({
    featureId: Joi.string().required(),
    name: Joi.string().required(),
    isOpenApi: Joi.boolean().required()
  })
  validateRequest(req, next, schema)
}

const UpdateFeature = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const {
    featureId,
    name,
    isOpenApi,
  } = req.body
  updateFeatureService({
    featureId,
    name,
    isOpenApi,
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
  ListFeatureSchema,
  ListFeature,
  CreateFeatureSchema,
  CreateFeature,
  UpdateFeatureSchema,
  UpdateFeature
}